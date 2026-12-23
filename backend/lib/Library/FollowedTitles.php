<?php
declare(strict_types=1);

// The titles somebody cares about: the ones they liked or saved.
final class FollowedTitles
{
    private const LIKED_OR_SAVED = 'SELECT item_id FROM ratings WHERE liked = 1 %1$s UNION SELECT item_id FROM watchlist WHERE 1 %1$s';

    public function __construct(private PDO $db)
    {
    }

    /** @return list<string> ids */
    public function of(int $userId): array
    {
        $titles = $this->db->prepare(sprintf(self::LIKED_OR_SAVED, 'AND user_id = ?'));
        $titles->execute([$userId, $userId]);
        return $titles->fetchAll(PDO::FETCH_COLUMN);
    }

    /** @return list<string> ids */
    public function ofEveryone(): array
    {
        return $this->db->query(sprintf(self::LIKED_OR_SAVED, ''))->fetchAll(PDO::FETCH_COLUMN);
    }
}
