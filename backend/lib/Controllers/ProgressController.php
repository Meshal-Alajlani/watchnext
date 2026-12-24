<?php
declare(strict_types=1);

// Where the user stopped in a show or an anime, and "Continue watching".
final class ProgressController extends Controller
{
    private const MOST = 40;                   // titles in "Continue watching"

    public function __construct(PDO $db, CachedCatalog $catalog, Auth $auth, private SeasonProgress $progress, private SeasonGuide $guide)
    {
        parent::__construct($db, $catalog, $auth);
    }

    // GET /me/watching  -> started and not finished, last changed first. Each card also has its section, so every page can
    // show its own, and the show's best episodes, to say how far the next one is.
    public function watching(): array
    {
        $user = $this->auth->requireUser();
        $ids = array_slice((new ContinueWatching($this->progress, $this->guide))->of((int) $user['id']), 0, self::MOST);
        $sections = (new TitleSections($this->db))->of($ids);
        $rated = (new EpisodeRatings($this->db))->of($ids);
        return ['results' => array_map(static fn(array $card): array => $card + [
            'section' => $sections[$card['id']],
            'bestEpisodes' => BestEpisodes::of($rated[$card['id']] ?? [], $card['seasons']['perSeason'] ?? null),
        ], $this->cards($this->visible($ids)))];
    }

    // PUT /me/progress/tt2560140   {"season": 3, "episode": 5}   Without an episode, only the season is known.
    // One more than the last season that is out means: seen everything. One more than its last episode: waiting for the next.
    public function set(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        ['season' => $season, 'episode' => $episode] = Http::body() + ['season' => null, 'episode' => null];
        $perSeason = $this->episodesPerSeason($id);
        self::requireBetween('season', $season, count($perSeason) + 1);
        if ($episode !== null) {
            self::requireBetween('episode', $episode, ($perSeason[$season - 1] ?? 0) + 1);
        }
        $this->progress->set((int) $user['id'], $id, $season, $episode);
        return ['id' => $id, 'mySeason' => $season, 'myEpisode' => $episode];
    }

    // DELETE /me/progress/tt2560140  -> not watching it
    public function clear(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        $this->progress->clear((int) $user['id'], $id);
        return ['id' => $id, 'mySeason' => null, 'myEpisode' => null];
    }

    /** How many episodes are out in season 1, 2 and so on. @return non-empty-list<int> */
    private function episodesPerSeason(string $id): array
    {
        // Nothing for a movie, a show that isn't out yet, or one that only counts years.
        return ($this->guide->of([$id])[$id]['perSeason'] ?? null) ?: throw new ApiError(400, 'This title has no seasons to choose from');
    }

    private static function requireBetween(string $name, mixed $value, int $most): void
    {
        if (!is_int($value) || $value < 1 || $value > $most) {
            throw new ApiError(400, "$name must be a number from 1 to $most");
        }
    }
}
