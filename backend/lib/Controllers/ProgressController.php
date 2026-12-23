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

    // GET /me/watching  -> started and not finished, last changed first. Each card also has its section, so every page can show its own.
    public function watching(): array
    {
        $user = $this->auth->requireUser();
        $ids = array_slice((new ContinueWatching($this->progress, $this->guide))->of((int) $user['id']), 0, self::MOST);
        $sections = (new TitleSections($this->db))->of($ids);
        $cards = $this->cards($this->visible($ids));
        return ['results' => array_map(static fn(array $card): array => $card + ['section' => $sections[$card['id']]], $cards)];
    }

    // PUT /me/progress/tt2560140   {"season": 3}   (one more than the last season that is out means: seen everything)
    public function set(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        $season = Http::body()['season'] ?? null;
        $last = $this->lastSeason($id);
        if (!is_int($season) || $season < 1 || $season > $last + 1) {
            throw new ApiError(400, 'season must be a number from 1 to ' . ($last + 1));
        }
        $this->progress->set((int) $user['id'], $id, $season);
        return ['id' => $id, 'mySeason' => $season];
    }

    // DELETE /me/progress/tt2560140  -> not watching it
    public function clear(string $id): array
    {
        $user = $this->auth->requireUser();
        $this->requireValidId($id);
        $this->progress->clear((int) $user['id'], $id);
        return ['id' => $id, 'mySeason' => null];
    }

    /** The newest season that is out. */
    private function lastSeason(string $id): int
    {
        $seasons = $this->guide->of([$id])[$id] ?? null;
        if (!isset($seasons['count'], $seasons['latest'])) {   // a movie, a show that isn't out yet, or one that only counts years
            throw new ApiError(400, 'This title has no seasons to choose from');
        }
        return $seasons['latest']['season'];
    }
}
