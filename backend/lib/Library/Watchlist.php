<?php
declare(strict_types=1);

// What one user saved for later: reads and changes their part of the watchlist table, and nothing else.
final class Watchlist
{
    private const MOST = 5000;                 // titles in one answer

    public function __construct(private PDO $db, private int $userId)
    {
    }

    /** @return list<string>  ids, last added first */
    public function ids(): array
    {
        $saved = $this->db->prepare('SELECT item_id FROM watchlist WHERE user_id = ? ORDER BY added_at DESC, item_id LIMIT ' . self::MOST);
        $saved->execute([$this->userId]);
        return $saved->fetchAll(PDO::FETCH_COLUMN);
    }

    /** @param ?string $addedAt  from remove(), to put a title back in its old place. Null means now. */
    public function add(string $id, ?string $addedAt = null): void
    {
        $this->db->prepare('INSERT IGNORE INTO watchlist (user_id, item_id, added_at) VALUES (?, ?, LEAST(COALESCE(?, NOW()), NOW()))')
            ->execute([$this->userId, $id, $addedAt]);
    }

    /** @return ?string  when the title had been added ("2026-12-23 11:58:00"), or null when it wasn't on the list */
    public function remove(string $id): ?string
    {
        $removed = $this->db->prepare('DELETE FROM watchlist WHERE user_id = ? AND item_id = ? RETURNING added_at');
        $removed->execute([$this->userId, $id]);
        return $removed->fetchColumn() ?: null;
    }
}
