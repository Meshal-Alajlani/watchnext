<?php
declare(strict_types=1);

// Search, popular movies and the movie page. Open to everyone; signed-in users also get their own state.
final class ItemsController extends Controller
{
    public function __construct(PDO $db, CachedCatalog $catalog, Auth $auth, private Sections $sections)
    {
        parent::__construct($db, $catalog, $auth);
    }

    // GET /search?q=inception
    public function search(): array
    {
        $query = trim((string) ($_GET['q'] ?? ''));
        if (mb_strlen($query) < 2 || mb_strlen($query) > 100) {
            throw new ApiError(400, 'Type between 2 and 100 characters');
        }
        return ['query' => $query, 'results' => $this->cards($this->catalog->search($query))];
    }

    // GET /popular?section=anime&genre=Comedy&limit=20&offset=0  (most liked first; used by the "what do you like" page)
    public function popular(): array
    {
        $section = $this->sections->get((string) ($_GET['section'] ?? Sections::MOVIES));
        $genre = $_GET['genre'] ?? null;
        if ($genre !== null && !in_array($genre, $section->genres, true)) {
            throw new ApiError(400, 'Unknown genre. Use one of: ' . implode(', ', $section->genres));
        }
        $limit = min(40, max(1, (int) ($_GET['limit'] ?? 20)));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));
        $sql = "SELECT id FROM ($section->catalog) c" . ($genre ? ' WHERE genres LIKE ?' : '')
            . " ORDER BY popularity DESC LIMIT $limit OFFSET $offset";
        $stmt = $this->db->prepare($sql);
        $stmt->execute($genre ? ["%$genre%"] : []);
        $rows = $this->catalog->details($stmt->fetchAll(PDO::FETCH_COLUMN));
        if ($this->hideMature()) {
            $rows = $this->withoutMature($rows);
        }
        return ['genre' => $genre, 'genres' => $section->genres, 'offset' => $offset, 'results' => $this->cards($rows)];
    }

    // GET /items/tt0468569  -> the movie, plus the rows on its page
    public function item(string $id): array
    {
        $this->requireValidId($id);
        $earlier = $this->db->prepare(
            "SELECT item_id FROM item_neighbors WHERE method = 'next_in_series' AND neighbor_id = ? ORDER BY score DESC LIMIT 5"
        );
        $earlier->execute([$id]);
        // Recommendations skip movies the user already rated or saved to the watchlist.
        // The series rows keep them, because they show the order of the series rather than suggestions.
        $known = $this->knownIds();
        $sameStory = $this->neighbors(Sections::STORY_METHODS, $id, 20);
        $related = [
            'earlier' => $earlier->fetchAll(PDO::FETCH_COLUMN),                // films before this one, closest first
            'next' => $this->neighbors(['next_in_series'], $id, 5),              // films after it, very next first
            'sameDirector' => $this->neighbors(['same_director'], $id, 8, $known),
            'moreLikeThis' => $this->neighbors($this->sections->movieMethods, $id, 8, $known),
            'sameStory' => $sameStory,                                         // an anime's other series and films
            'moreAnime' => $this->neighbors(Sections::ANIME_METHODS, $id, 12, $known + array_fill_keys($sameStory, true)),
        ];
        $rows = $this->catalog->details([$id, ...array_merge(...array_values($related))]);
        $row = $rows[$id] ?? null;
        if ($row === null) {
            throw $this->catalog->providerUnavailable
                ? new ApiError(503, 'Movie details are not available right now. Try again later.')
                : new ApiError(404, 'Movie not found');
        }

        $hide = $this->hideMature();
        $out = [];
        foreach ($related as $name => $ids) {
            $list = [];
            foreach ($ids as $relatedId) {                 // keep each row's own ranking order
                if (isset($rows[$relatedId])) {
                    $list[$relatedId] = $rows[$relatedId];
                }
            }
            $out[$name] = $this->cards($hide ? $this->withoutMature($list) : $list);
        }
        usort($out['sameStory'], static fn(array $a, array $b): int => ($a['year'] ?? 9999) <=> ($b['year'] ?? 9999));   // watch order
        $item = $this->cards([$row])[0] + ItemPresenter::details($row);
        return ['item' => $item + ['anime' => $this->animeFacts($id)], 'related' => $out];
    }

    /** What we know about an anime that OMDb doesn't. Null for everything else. */
    private function animeFacts(string $id): ?array
    {
        $stmt = $this->db->prepare('SELECT format, episodes, other_title FROM anime WHERE item_id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row === false ? null : [
            'format' => $row['format'],
            'episodes' => $row['episodes'] === null ? null : (int) $row['episodes'],
            'otherTitle' => $row['other_title'],
        ];
    }

    private function neighbors(array $methods, string $id, int $limit, array $exclude = []): array
    {
        return array_keys((new NeighborRecommender($this->db, $methods))->recommend([$id], $exclude, $limit));
    }
}
