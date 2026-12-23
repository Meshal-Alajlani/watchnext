<?php
declare(strict_types=1);

// The titles somebody cares about: the ones they liked, saved or started.
final class FollowedTitles
{
    private const FOLLOWED = 'SELECT item_id FROM ratings WHERE liked = 1 %1$s UNION SELECT item_id FROM watchlist WHERE 1 %1$s
        UNION SELECT item_id FROM season_progress WHERE 1 %1$s';

    public function __construct(private PDO $db)
    {
    }

    /** @return list<string> ids */
    public function of(int $userId): array
    {
        $titles = $this->db->prepare(sprintf(self::FOLLOWED, 'AND user_id = ?'));
        $titles->execute([$userId, $userId, $userId]);
        return $titles->fetchAll(PDO::FETCH_COLUMN);
    }

    /** @return list<string> ids */
    public function ofEveryone(): array
    {
        return $this->db->query(sprintf(self::FOLLOWED, ''))->fetchAll(PDO::FETCH_COLUMN);
    }
}
