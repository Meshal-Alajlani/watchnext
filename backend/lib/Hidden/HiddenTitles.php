<?php
declare(strict_types=1);

// The titles this site never shows, wherever they would come from: rows, search, lists or their own page.
// Reads and changes the hidden_titles table, and nothing else. Why a title is hidden is up to HiddenTopics and hidden_titles.csv.
final class HiddenTitles
{
    /** SQL condition on `items i`: this title may be shown. */
    public const SHOWN = 'NOT EXISTS (SELECT 1 FROM hidden_titles h WHERE h.item_id = i.id AND h.hidden)';

    /** @var ?array<string, true> */
    private ?array $ids = null;

    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, true>  ids, as keys. Read once per request. */
    public function ids(): array
    {
        return $this->ids ??= array_fill_keys(
            $this->db->query('SELECT item_id FROM hidden_titles WHERE hidden')->fetchAll(PDO::FETCH_COLUMN),
            true
        );
    }

    /** What the rule found. A title that was decided by hand stays as it is. @param list<string> $ids */
    public function hide(array $ids): void
    {
        $this->save('INSERT IGNORE INTO hidden_titles (item_id, hidden) VALUES (?, ?)', array_fill_keys($ids, true));
    }

    /** What was decided by hand. @param array<string, bool> $hidden  id => hide it? */
    public function decide(array $hidden): void
    {
        $this->save('REPLACE INTO hidden_titles (item_id, hidden) VALUES (?, ?)', $hidden);
    }

    /** @param array<string, bool> $hidden */
    private function save(string $sql, array $hidden): void
    {
        $save = $this->db->prepare($sql);
        foreach ($hidden as $id => $hide) {
            $save->execute([$id, (int) $hide]);
        }
        $this->ids = null;
    }
}
