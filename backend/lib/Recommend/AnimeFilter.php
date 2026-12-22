<?php
declare(strict_types=1);

// Decorator: takes any recommender and keeps only some kinds of anime, such as films or short series,
// in the same order.
final class AnimeFilter implements Recommender
{
    /** @param string $condition  SQL condition on `anime a` and `items i`; written by us, never user input */
    public function __construct(private Recommender $recommender, private PDO $db, private string $condition)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $ranked = $this->recommender->recommend($likes, $exclude, PHP_INT_MAX);
        if (!$ranked) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ranked), '?'));
        $kept = $this->db->prepare(
            "SELECT a.item_id FROM anime a JOIN items i ON i.id = a.item_id WHERE a.item_id IN ($in) AND $this->condition"
        );
        $kept->execute(array_keys($ranked));
        return array_slice(array_intersect_key($ranked, array_flip($kept->fetchAll(PDO::FETCH_COLUMN))), 0, $limit, true);
    }
}
