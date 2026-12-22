<?php
declare(strict_types=1);

// Recommends from the item_neighbors table: for each liked movie, take its neighbours and add up their scores.
// $methods picks the rows, one or several kinds together: 'ease' (the model), 'new_films' (films newer than the
// model, see scripts/build_similar.php), 'next_in_series' or 'same_director' (the rules).
// $decay makes recent likes count more: the newest like has weight 1, the one before 0.9, then 0.81 ...
// This is the same logic as recommend() in tools/try_recommender.py.
final class NeighborRecommender implements Recommender
{
    /** @param list<string> $methods */
    public function __construct(private PDO $db, private array $methods, private float $decay = 1.0)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        if (!$likes) {
            return [];
        }
        $weight = [];
        foreach (array_values($likes) as $position => $id) {
            $weight[$id] = $this->decay ** $position;
        }
        $methods = implode(',', array_fill(0, count($this->methods), '?'));
        $items = implode(',', array_fill(0, count($weight), '?'));
        $stmt = $this->db->prepare(
            "SELECT item_id, neighbor_id, score FROM item_neighbors WHERE method IN ($methods) AND item_id IN ($items)"
        );
        $stmt->execute([...$this->methods, ...array_keys($weight)]);

        $total = [];
        $best = [];
        foreach ($stmt as $row) {
            $id = $row['neighbor_id'];
            if (isset($exclude[$id]) || isset($weight[$id])) {
                continue;
            }
            $part = (float) $row['score'] * $weight[$row['item_id']];
            $total[$id] = ($total[$id] ?? 0.0) + $part;
            if (!isset($best[$id]) || $part > $best[$id][0]) {
                $best[$id] = [$part, $row['item_id']];
            }
        }
        arsort($total);
        $out = [];
        foreach (array_slice($total, 0, $limit, true) as $id => $score) {
            $out[(string) $id] = ['score' => $score, 'because' => $best[$id][1]];
        }
        return $out;
    }
}
