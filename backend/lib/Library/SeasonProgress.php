<?php
declare(strict_types=1);

// The season each user is on, for the shows and anime they started: reads and changes season_progress, and nothing else.
// Somebody who has seen everything is on the season after the last one. So when that one comes out, they have something
// to watch again, and nothing needs to be updated for it.
final class SeasonProgress
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, int>  id => season, last changed first */
    public function of(int $userId): array
    {
        $started = $this->db->prepare('SELECT item_id, season FROM season_progress WHERE user_id = ? ORDER BY updated_at DESC, item_id');
        $started->execute([$userId]);
        return array_map('intval', $started->fetchAll(PDO::FETCH_KEY_PAIR));
    }

    public function set(int $userId, string $id, int $season): void
    {
        $this->db->prepare(
            'INSERT INTO season_progress (user_id, item_id, season) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE season = VALUES(season)'
        )->execute([$userId, $id, $season]);
    }

    public function clear(int $userId, string $id): void
    {
        $this->db->prepare('DELETE FROM season_progress WHERE user_id = ? AND item_id = ?')->execute([$userId, $id]);
    }
}
