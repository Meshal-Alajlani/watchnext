<?php
declare(strict_types=1);

// The links of some titles from the item_neighbors table. Every title is read once per request, however many
// rows of the page ask for it, so a page costs one query instead of one per row.
// $methods picks the kinds of links, one or several together: 'ease' (the model), 'new_films' (films newer than
// the model), 'next_in_series' (a rule), 'tv_similar' (shows) ... sql/schema.sql lists them all.
final class NeighborLinks
{
    /** @var array<string, array<string, float>>  title => [linked title => score] */
    private array $loaded = [];

    /** @param list<string> $methods */
    public function __construct(private PDO $db, private array $methods)
    {
    }

    /** @param list<string> $ids  @return array<string, array<string, float>>  same order; titles without links have an empty list */
    public function of(array $ids): array
    {
        $this->load(array_values(array_filter($ids, fn(string $id): bool => !isset($this->loaded[$id]))));
        $links = [];
        foreach ($ids as $id) {
            $links[$id] = $this->loaded[$id];
        }
        return $links;
    }

    private function load(array $ids): void
    {
        if (!$ids) {
            return;
        }
        $this->loaded += array_fill_keys($ids, []);
        $rows = $this->db->prepare(
            'SELECT item_id, neighbor_id, score FROM item_neighbors
             WHERE item_id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')
               AND method IN (' . implode(',', array_fill(0, count($this->methods), '?')) . ')'
        );
        $rows->execute([...$ids, ...$this->methods]);
        foreach ($rows as $row) {
            $links = &$this->loaded[$row['item_id']];
            $links[$row['neighbor_id']] = ($links[$row['neighbor_id']] ?? 0.0) + (float) $row['score'];
        }
    }
}
