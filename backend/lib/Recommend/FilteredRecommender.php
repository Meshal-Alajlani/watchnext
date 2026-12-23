<?php
declare(strict_types=1);

// Decorator: takes any recommender and keeps only some of its titles, such as anime films or shows with one
// season, in the same order.
final class FilteredRecommender implements Recommender
{
    /**
     * @param string $from       SQL tables to look in, with the titles as `items i`
     * @param string $condition  SQL condition on them. Both are written by us, never user input.
     */
    public function __construct(private Recommender $recommender, private PDO $db, private string $from, private string $condition)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $ranked = $this->recommender->recommend($likes, $exclude, PHP_INT_MAX);
        if (!$ranked) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ranked), '?'));
        $kept = $this->db->prepare("SELECT i.id FROM $this->from WHERE i.id IN ($in) AND ($this->condition)");
        $kept->execute(array_keys($ranked));
        return array_slice(array_intersect_key($ranked, array_flip($kept->fetchAll(PDO::FETCH_COLUMN))), 0, $limit, true);
    }
}
