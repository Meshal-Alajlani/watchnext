<?php
declare(strict_types=1);

// Recommends what the liked titles are linked to: for each like, take its links and add up their scores.
// $decay makes recent likes count more: the newest like has weight 1, the one before 0.9, then 0.81 ...
// This is the same logic as recommend() in tools/try_recommender.py.
final class NeighborRecommender implements Recommender
{
    public function __construct(private NeighborLinks $links, private float $decay = 1.0)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $exclude += array_fill_keys($likes, true);
        $total = [];
        $best = [];
        $weight = 1.0;
        foreach ($this->links->of($likes) as $like => $links) {
            foreach (array_diff_key($links, $exclude) as $id => $score) {
                $part = $score * $weight;
                $total[$id] = ($total[$id] ?? 0.0) + $part;
                if (!isset($best[$id]) || $part > $best[$id][0]) {
                    $best[$id] = [$part, $like];
                }
            }
            $weight *= $this->decay;
        }
        arsort($total);
        $out = [];
        foreach (array_slice($total, 0, $limit, true) as $id => $score) {
            $out[$id] = ['score' => $score, 'because' => $best[$id][1]];
        }
        return $out;
    }
}
