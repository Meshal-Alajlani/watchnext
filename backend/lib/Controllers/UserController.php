<?php
declare(strict_types=1);

// Everything under /me: settings, thumbs up/down, watchlist, and the home page recommendations.
final class UserController extends Controller
{
    private const MAX_PICKS = 200;   // how deep "See all picks" can page

    public function __construct(PDO $db, CachedCatalog $catalog, Auth $auth, private Sections $sections)
    {
        parent::__construct($db, $catalog, $auth);
    }

    // GET /me
    public function me(): array
    {
        return $this->meFor($this->auth->requireUser());
    }

    // PATCH /me   {"hideMature": true, "displayName": "Ali"}  (send only what changes)
    public function updateMe(): array
    {
        $user = $this->auth->requireUser();
        $body = Http::body();
        if (array_key_exists('hideMature', $body)) {
            if (!is_bool($body['hideMature'])) {
                throw new ApiError(400, 'hideMature must be true or false');
            }
            $this->db->prepare('UPDATE users SET hide_mature = ? WHERE id = ?')->execute([(int) $body['hideMature'], $user['id']]);
        }
        if (array_key_exists('displayName', $body)) {
            $name = is_string($body['displayName']) ? trim($body['displayName']) : '';
            if ($name === '' || mb_strlen($name) > 100) {
                throw new ApiError(400, 'displayName must be 1 to 100 characters');
            }
            $this->db->prepare('UPDATE users SET display_name = ? WHERE id = ?')->execute([$name, $user['id']]);
        }
        $fresh = $this->db->prepare('SELECT * FROM users WHERE id = ?');
        $fresh->execute([$user['id']]);
        return $this->meFor($fresh->fetch());
    }

    // DELETE /me  -> removes the account's data (ratings and watchlist go with it)
    public function deleteMe(): array
    {
        $user = $this->auth->requireUser();
        $this->db->prepare('DELETE FROM users WHERE id = ?')->execute([$user['id']]);
        return ['deleted' => true];
    }

    // GET /me/recommendations?section=tv  -> the rows of the home page, or of the TV or anime page
    public function recommendations(): array
    {
        $user = $this->auth->requireUser();
        $feed = (new HomeFeed($this->db, $this->catalog))->build($user, $this->section());
        // The cards of the whole page at once, so thumbs, watchlist and seasons take one query each and not one per row.
        $items = array_column(array_merge(...array_column($feed['rows'], 'items')), 'item');
        $cards = array_column($this->cards($items), null, 'id');
        $rows = [];
        foreach ($feed['rows'] as $row) {
            $inTopCard = $row['key'] === 'picked' ? HomeFeed::TOP_CARD : 0;
            foreach ($row['items'] as $i => ['item' => $item, 'because' => $because]) {
                $row['items'][$i] = ['because' => $because] + $cards[$item['id']] + ($i < $inTopCard ? ItemPresenter::teaser($item) : []);
            }
            $rows[] = $row;
        }
        return ['likes' => $feed['likes'], 'rows' => $rows];
    }

    // GET /me/picks?section=tv&offset=0&limit=24  -> all of the model's picks for you, best match first ("See all picks")
    // Skips movies already rated or in the watchlist, and 18+ movies when Hide 18+ is on.
    public function picks(): array
    {
        $user = $this->auth->requireUser();
        $limit = min(24, max(1, (int) ($_GET['limit'] ?? 24)));
        $offset = min(self::MAX_PICKS, max(0, (int) ($_GET['offset'] ?? 0)));

        $section = $this->section();
        $taste = Taste::of($this->db, (int) $user['id'], $section);
        if ($taste->count() === 0) {
            return ['results' => [], 'nextOffset' => null];
        }

        $ranked = $section->picks->recommend($taste->recentLikes(), $this->knownIds(), min($offset + $limit, self::MAX_PICKS));
        $page = array_slice($ranked, $offset, $limit, true);
        if ((bool) $user['hide_mature']) {
            // An unknown age rating is left out rather than risk showing an 18+ film.
            $rows = array_filter($this->catalog->details(array_keys($page)),
                fn(array $r) => $r['details_fetched_at'] !== null && !ItemPresenter::isMature($r['age_rating']));
        } else {
            $rows = $this->catalog->cards(array_keys($page));
        }

        $cards = [];
        foreach ($this->cards($rows) as $card) {
            $cards[] = $card + ['because' => $taste->because($page[$card['id']]['because'] ?? null)];
        }
        $more = count($page) === $limit && $offset + $limit < self::MAX_PICKS;
        return ['results' => $cards, 'nextOffset' => $more ? $offset + $limit : null];
    }

    // GET /me/ratings?liked=1  -> newest first
    public function ratings(): array
    {
        $user = $this->auth->requireUser();
        $filter = isset($_GET['liked']) ? ' AND liked = ' . ((int) $_GET['liked'] === 1 ? 1 : 0) : '';
        $stmt = $this->db->prepare("SELECT item_id, liked, rated_at FROM ratings WHERE user_id = ?$filter ORDER BY rated_at DESC LIMIT 500");
        $stmt->execute([$user['id']]);
        $ratings = $stmt->fetchAll();
        $rows = $this->catalog->cards(array_column($ratings, 'item_id'));
        $cards = [];
        foreach ($this->cards($rows) as $card) {
            $cards[$card['id']] = $card;
        }
        $out = [];
        foreach ($ratings as $r) {
            if (isset($cards[$r['item_id']])) {
                $out[] = $cards[$r['item_id']] + ['ratedAt' => $r['rated_at']];
            }
        }
        return ['results' => $out];
    }

    // PUT /me/ratings/tt0468569   {"liked": true}   (thumbs up = true, thumbs down = false)
    public function rate(string $id): array
    {
        $user = $this->auth->requireUser();
        $liked = Http::body()['liked'] ?? null;
        if (!is_bool($liked)) {
            throw new ApiError(400, 'Send {"liked": true} or {"liked": false}');
        }
        $this->requireItem($id);
        $this->db->prepare(
            'INSERT INTO ratings (user_id, item_id, liked) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE liked = VALUES(liked), rated_at = CURRENT_TIMESTAMP(3)'
        )->execute([$user['id'], $id, (int) $liked]);
        return ['id' => $id, 'myRating' => $liked ? 'like' : 'dislike'];
    }

    // DELETE /me/ratings/tt0468569  -> removes the thumbs
    public function unrate(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        $this->db->prepare('DELETE FROM ratings WHERE user_id = ? AND item_id = ?')->execute([$user['id'], $id]);
        return ['id' => $id, 'myRating' => null];
    }

    // GET /me/watchlist  -> newest first
    public function watchlist(): array
    {
        $user = $this->auth->requireUser();
        $stmt = $this->db->prepare('SELECT item_id FROM watchlist WHERE user_id = ? ORDER BY added_at DESC LIMIT 500');
        $stmt->execute([$user['id']]);
        $rows = $this->catalog->cards($stmt->fetchAll(PDO::FETCH_COLUMN));
        return ['results' => $this->cards($rows)];
    }

    // PUT /me/watchlist/tt0468569
    public function addToWatchlist(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireItem($id);
        $this->db->prepare('INSERT IGNORE INTO watchlist (user_id, item_id) VALUES (?, ?)')->execute([$user['id'], $id]);
        return ['id' => $id, 'inWatchlist' => true];
    }

    // DELETE /me/watchlist/tt0468569
    public function removeFromWatchlist(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        $this->db->prepare('DELETE FROM watchlist WHERE user_id = ? AND item_id = ?')->execute([$user['id'], $id]);
        return ['id' => $id, 'inWatchlist' => false];
    }

    // The movie must be in our items table before it can be rated (a foreign key needs it).
    // Movies found through OMDb search may not be saved yet, so fetch them once.
    private function requireItem(string $id): void
    {
        $this->requireValidId($id);
        if (!$this->catalog->saved([$id]) && !$this->catalog->item($id)) {
            throw $this->catalog->providerUnavailable
                ? new ApiError(503, 'Movie details are not available right now. Try again later.')
                : new ApiError(404, 'Movie not found');
        }
    }

    private function section(): Section
    {
        return $this->sections->get((string) ($_GET['section'] ?? Sections::MOVIES));
    }

    /** @return array<string, int>  how many likes count in each section */
    private function sectionLikes(int $userId): array
    {
        $sections = $this->sections->all();
        $sums = array_map(static fn(Section $s): string => "COALESCE(SUM($s->countsWhen), 0) AS $s->key", $sections);
        $stmt = $this->db->prepare(
            'SELECT ' . implode(', ', $sums) . ' FROM ratings r JOIN items i ON i.id = r.item_id WHERE r.user_id = ? AND r.liked = 1'
        );
        $stmt->execute([$userId]);
        return array_map('intval', $stmt->fetch());
    }

    private function meFor(array $user): array
    {
        $counts = $this->db->prepare(
            'SELECT (SELECT COUNT(*) FROM ratings WHERE user_id = ? AND liked = 1) AS likes,
                    (SELECT COUNT(*) FROM ratings WHERE user_id = ? AND liked = 0) AS dislikes,
                    (SELECT COUNT(*) FROM watchlist WHERE user_id = ?) AS watchlist'
        );
        $counts->execute([$user['id'], $user['id'], $user['id']]);
        $c = $counts->fetch();
        return [
            'displayName' => $user['display_name'],
            'hideMature' => (bool) $user['hide_mature'],
            'likes' => (int) $c['likes'],
            'dislikes' => (int) $c['dislikes'],
            'watchlist' => (int) $c['watchlist'],
            'sectionLikes' => $this->sectionLikes((int) $user['id']),
        ];
    }
}
