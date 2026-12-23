<?php
declare(strict_types=1);

// "Because you liked Goodfellas and Casino": one row for each different thing the user enjoys (see TasteGroups),
// so the crime shows and the comedies don't get mixed into one list.
final readonly class TasteRows implements RowRule
{
    private const ROWS = 4;
    private const NAMES = 2;                   // likes named in the title

    public function __construct(private NeighborLinks $links, private Recommender $recommender)
    {
    }

    public function rows(Taste $taste): array
    {
        $rows = [];
        foreach (array_slice(TasteGroups::of($this->links->of($taste->recentLikes())), 0, self::ROWS) as $likes) {
            $rows[] = new FeedRow("taste:$likes[0]", 'Because you liked ' . self::names($likes, $taste), 'model', $this->recommender, $likes);
        }
        return $rows;
    }

    /** "The Lord of the Rings and Willow": the films of one series share the name before the colon, so it is said once. */
    private static function names(array $likes, Taste $taste): string
    {
        $names = array_map(static fn(string $id): string => explode(': ', $taste->liked[$id]['title'])[0], $likes);
        return implode(' and ', array_slice(array_unique($names), 0, self::NAMES));
    }
}
