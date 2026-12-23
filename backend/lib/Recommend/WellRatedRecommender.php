<?php
declare(strict_types=1);

// Decorator: takes any recommender and leaves out the weak titles, so better ones move up into their places.
final class WellRatedRecommender implements Recommender
{
    public function __construct(private Recommender $recommender, private WeakTitles $weak)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        return $this->recommender->recommend($likes, $exclude + $this->weak->ids(), $limit);
    }
}
