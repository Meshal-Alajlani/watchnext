<?php
declare(strict_types=1);

// Everything one title is linked to, of every kind, for its own page. One query answers all the rows there.
final class TitleLinks
{
    /** @var array<string, array<string, float>>  method => [linked title => score], best first */
    private array $byMethod = [];

    public function __construct(private PDO $db, private string $id)
    {
        $rows = $db->prepare('SELECT method, neighbor_id, score FROM item_neighbors WHERE item_id = ? ORDER BY score DESC, neighbor_id');
        $rows->execute([$id]);
        foreach ($rows as $row) {
            $this->byMethod[$row['method']][$row['neighbor_id']] = (float) $row['score'];
        }
    }

    /**
     * @param list<string> $methods          kinds of links, ranked together
     * @param array<string, mixed> $exclude  ids to leave out, as keys
     * @return list<string>  best first
     */
    public function top(array $methods, int $limit, array $exclude = []): array
    {
        $links = [];
        foreach ($methods as $method) {
            $links += $this->byMethod[$method] ?? [];
        }
        arsort($links);
        return array_slice(array_keys(array_diff_key($links, $exclude)), 0, $limit);
    }

    /** The films of the same series that came before this one, closest first. @return list<string> */
    public function before(int $limit): array
    {
        $rows = $this->db->prepare(
            "SELECT item_id FROM item_neighbors WHERE method = 'next_in_series' AND neighbor_id = ? ORDER BY score DESC LIMIT $limit"
        );
        $rows->execute([$this->id]);
        return $rows->fetchAll(PDO::FETCH_COLUMN);
    }
}
