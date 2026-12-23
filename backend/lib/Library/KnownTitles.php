<?php
declare(strict_types=1);

// The titles somebody doesn't need as a suggestion anymore: they rated, saved or started them.
final class KnownTitles
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, true>  ids, as keys */
    public function of(int $userId): array
    {
        $known = $this->db->prepare(
            'SELECT item_id FROM ratings WHERE user_id = ? UNION SELECT item_id FROM watchlist WHERE user_id = ?
             UNION SELECT item_id FROM season_progress WHERE user_id = ?'
        );
        $known->execute([$userId, $userId, $userId]);
        return array_fill_keys($known->fetchAll(PDO::FETCH_COLUMN), true);
    }
}
