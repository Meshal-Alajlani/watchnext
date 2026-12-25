<?php
declare(strict_types=1);

// Search, popular movies and the movie page. Open to everyone; signed-in users also get their own state.
final class ItemsController extends Controller
{
    private const CLOSE = 8;                   // of a title's links, this many are close enough to call similar

    public function __construct(PDO $db, CachedCatalog $catalog, Auth $auth, private Sections $sections)
    {
        parent::__construct($db, $catalog, $auth);
    }

    // GET /search?q=inception
    public function search(): array
    {
        $query = trim(Http::query('q'));
        if (mb_strlen($query) < 2 || mb_strlen($query) > 100) {
            throw new ApiError(400, 'Type between 2 and 100 characters');
        }
        return ['query' => $query, 'results' => $this->cards($this->catalog->search($query))];
    }

    // GET /popular?section=tv&genre=Comedy&limit=20&offset=0  (most liked first; used by the "what do you like" page)
    public function popular(): array
    {
        $section = $this->sections->get(Http::query('section', Sections::MOVIES));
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
        $rows = $this->visible($stmt->fetchAll(PDO::FETCH_COLUMN));
        return ['genre' => $genre, 'genres' => $section->genres, 'offset' => $offset, 'results' => $this->cards($rows)];
    }

    // GET /items/tt0468569  -> the movie, plus the rows on its page
    public function item(string $id): array
    {
        $this->requireValidId($id);
        $related = $this->related($id);
        $row = $this->catalog->item($id);
        if ($row === null) {
            throw $this->catalog->providerUnavailable
                ? new ApiError(503, 'Movie details are not available right now. Try again later.')
                : new ApiError(404, 'Movie not found');
        }
        $related = $this->withCards($related);
        usort($related['sameStory'], static fn(array $a, array $b): int => ($a['year'] ?? 9999) <=> ($b['year'] ?? 9999));   // watch order
        $item = $this->cards([$row])[0] + ItemPresenter::details($row);
        return ['item' => $item + ['anime' => $this->animeFacts($id)] + $this->episodes($item), 'related' => $related];
    }

    /** What IMDb's voters gave the episodes of a show. Empty lists for a movie. */
    private function episodes(array $item): array
    {
        $rated = $item['kind'] === 'tv' ? (new EpisodeRatings($this->db))->of([$item['id']])[$item['id']] ?? [] : [];
        return ['episodeRatings' => $rated, 'bestEpisodes' => BestEpisodes::of($rated, $item['seasons']['perSeason'] ?? null)];
    }

    /** The rows on a title's page. @return array<string, list<string>>  row => ids, best first */
    private function related(string $id): array
    {
        $links = new TitleLinks($this->db, $id);
        // Recommendations skip titles the user already rated, saved or started.
        // The series rows keep them, because they show the order of the series rather than suggestions.
        // Shows and anime that most people found weak aren't suggested either.
        $skip = $this->notToSuggest();
        $skipWeak = $skip + $this->sections->weak->ids();
        $sameStory = $links->top(Sections::STORY_METHODS, 20);
        $earlier = $links->before(5);
        $next = $links->top(['next_in_series'], 5);
        // A film has one place on the page: the next row skips what the rows above it already show.
        $series = array_fill_keys([...$earlier, ...$next], true);
        $sameDirector = $links->top(['same_director'], 8, $skip + $series);
        return [
            'earlier' => $earlier,                                             // films before this one, closest first
            'next' => $next,                                                   // films after it, very next first
            'sameDirector' => $sameDirector,
            'moreLikeThis' => $links->top($this->sections->movieMethods, 8, $skip + $series + array_fill_keys($sameDirector, true)),
            'shows' => $links->top(Sections::TV_METHODS, 12, $skipWeak),       // on a movie's page too
            'sameStory' => $sameStory,                                         // an anime's other series and films
            'moreAnime' => $links->top(Sections::ANIME_METHODS, 12, $skipWeak + array_fill_keys($sameStory, true)),
            'similarLikes' => array_slice($this->likedAmong($this->closest($links)), 0, 2),
        ];
    }

    /**
     * The titles this one is closest to, compared with its own kind first: a movie with movies, an anime with anime.
     * @return list<string>  best first
     */
    private function closest(TitleLinks $links): array
    {
        foreach ([Sections::ANIME_METHODS, $this->sections->movieMethods, Sections::TV_METHODS] as $methods) {
            if ($closest = $links->top($methods, self::CLOSE)) {
                return $closest;
            }
        }
        return [];
    }

    /** @param list<string> $ids  @return list<string>  the ones the signed-in user liked, in the same order */
    private function likedAmong(array $ids): array
    {
        $state = $this->userState($ids);
        return array_values(array_filter($ids, static fn(string $id): bool => ($state[$id]['myRating'] ?? null) === 'like'));
    }

    /** Turns the ids of every row into cards, all in one go. */
    private function withCards(array $rows): array
    {
        $cards = array_column($this->cards($this->visible(array_merge(...array_values($rows)))), null, 'id');
        return array_map(static fn(array $ids): array => array_values(array_filter(array_map(
            static fn(string $id): ?array => $cards[$id] ?? null, $ids))), $rows);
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
}
