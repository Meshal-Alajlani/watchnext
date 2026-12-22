<?php
declare(strict_types=1);

// Decorator: takes any recommender and keeps only its recent films, in the same order.
// Recent means from the year it was 6 months ago, or later. So the row never runs empty in January, and
// from July on it shows this year's films only. (We store the release year, not the day.)
final class NewReleaseRecommender implements Recommender
{
    public function __construct(private Recommender $recommender, private PDO $db)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $ranked = $this->recommender->recommend($likes, $exclude, PHP_INT_MAX);
        if (!$ranked) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ranked), '?'));
        $recent = $this->db->prepare("SELECT id FROM items WHERE id IN ($in) AND year BETWEEN ? AND ?");
        $recent->execute([...array_keys($ranked), (int) date('Y', strtotime('-6 months')), (int) date('Y')]);
        return array_slice(array_intersect_key($ranked, array_flip($recent->fetchAll(PDO::FETCH_COLUMN))), 0, $limit, true);
    }
}
