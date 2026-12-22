<?php
declare(strict_types=1);

// "More from <director>" for the directors the user likes most.
final readonly class DirectorRows implements RowRule
{
    private const DIRECTORS = 2;

    public function __construct(private Recommender $recommender)
    {
    }

    public function rows(Taste $taste): array
    {
        $byDirector = [];
        foreach ($taste->liked as $id => $movie) {
            $director = $movie['director'];
            if ($director !== null && !str_contains($director, '|')) {   // skip films with several directors
                $byDirector[$director][] = (string) $id;
            }
        }
        // Most liked first. The sort keeps the order of ties, so the most recent one wins.
        uasort($byDirector, static fn(array $a, array $b): int => count($b) <=> count($a));
        $rows = [];
        foreach (array_slice($byDirector, 0, self::DIRECTORS, true) as $director => $ids) {
            $rows[] = new FeedRow("director:$director", "More from $director", 'rule', $this->recommender, $ids);
        }
        return $rows;
    }
}
