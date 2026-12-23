<?php
declare(strict_types=1);

// The season and episode each user is on, for the shows and anime they started: reads and changes season_progress, and
// nothing else. Somebody who has seen everything is on the season after the last one, or on the next episode when that
// season is still running. So when it comes out, they have something to watch again, and nothing needs to be updated for it.
final class SeasonProgress
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, array{season: int, episode: ?int}>  by id, last changed first; no episode when they only said the season */
    public function of(int $userId): array
    {
        $started = $this->db->prepare('SELECT item_id, season, episode FROM season_progress WHERE user_id = ? ORDER BY updated_at DESC, item_id');
        $started->execute([$userId]);
        return $started->fetchAll(PDO::FETCH_UNIQUE);
    }

    public function set(int $userId, string $id, int $season, ?int $episode): void
    {
        $this->db->prepare(
            'INSERT INTO season_progress (user_id, item_id, season, episode) VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE season = VALUES(season), episode = VALUES(episode)'
        )->execute([$userId, $id, $season, $episode]);
    }

    public function clear(int $userId, string $id): void
    {
        $this->db->prepare('DELETE FROM season_progress WHERE user_id = ? AND item_id = ?')->execute([$userId, $id]);
    }
}
