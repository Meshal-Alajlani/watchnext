<?php
declare(strict_types=1);

// The baseline: what most people liked. Used for new users who have not liked anything yet.
final class PopularityRecommender implements Recommender
{
    /** @param string $catalog  SQL query for everything it can choose from, with the columns id and popularity */
    public function __construct(private PDO $db, private string $catalog)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $take = $limit + min(count($exclude), 1000);
        $stmt = $this->db->query("$this->catalog ORDER BY popularity DESC LIMIT $take");
        $out = [];
        foreach ($stmt as $row) {
            if (!isset($exclude[$row['id']])) {
                $out[$row['id']] = ['score' => (float) $row['popularity'], 'because' => null];
            }
            if (count($out) === $limit) {
                break;
            }
        }
        return $out;
    }
}
