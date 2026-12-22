<?php
declare(strict_types=1);

// "Because you liked X" for the two newest likes. New users get "More like X" for each of their first likes
// instead, because there isn't enough yet for "Picked for you".
final readonly class BecauseRows implements RowRule
{
    public function __construct(private Recommender $recommender)
    {
    }

    public function rows(Taste $taste): array
    {
        $rows = [];
        foreach (array_slice($taste->likes(), 0, $taste->isFull() ? 2 : 4) as $id) {
            $title = ($taste->isFull() ? 'Because you liked ' : 'More like ') . $taste->liked[$id]['title'];
            $rows[] = new FeedRow("because:$id", $title, 'model', $this->recommender, [$id]);
        }
        return $rows;
    }
}
