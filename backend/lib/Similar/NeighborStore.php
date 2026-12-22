<?php
declare(strict_types=1);

// Saves one method's rows in the item_neighbors table and leaves every other method alone.
final class NeighborStore
{
    private const BATCH = 1000;

    /** @var array<int, PDOStatement>  one prepared INSERT per batch size (all full batches share one) */
    private array $statements = [];

    public function __construct(private PDO $db)
    {
    }

    /**
     * Replaces all rows of one method in a single transaction: visitors see the old list or the new one,
     * never half, and if anything fails the old list stays.
     * @param array<string, array<string, float>> $links  film => [related film => score]
     */
    public function replace(string $method, array $links): int
    {
        $this->db->beginTransaction();
        try {
            $this->db->prepare('DELETE FROM item_neighbors WHERE method = ?')->execute([$method]);
            $saved = 0;
            $values = [];
            ksort($links);                     // primary key order: the fastest way to insert into InnoDB
            foreach ($links as $id => $related) {
                foreach ($related as $other => $score) {
                    array_push($values, $id, $other, $method, $score);
                    if (count($values) === 4 * self::BATCH) {
                        $saved += $this->insert($values);
                        $values = [];
                    }
                }
            }
            $saved += $this->insert($values);
            $this->db->commit();
            return $saved;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    private function insert(array $values): int
    {
        if (!$values) {
            return 0;
        }
        $count = intdiv(count($values), 4);
        $this->statements[$count] ??= $this->db->prepare(
            'INSERT INTO item_neighbors (item_id, neighbor_id, method, score) VALUES ' . implode(',', array_fill(0, $count, '(?, ?, ?, ?)'))
        );
        $this->statements[$count]->execute($values);
        return $count;
    }
}
