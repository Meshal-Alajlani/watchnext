<?php
declare(strict_types=1);

// Not new shows but the liked ones themselves, when they have a new season out or coming. That's why it
// ignores $exclude, which holds everything the user already rated.
final class NewSeasonRecommender implements Recommender
{
    public function __construct(private SeasonGuide $guide)
    {
    }

    public function recommend(array $likes, array $exclude, int $limit): array
    {
        $out = [];
        foreach (array_slice($this->guide->withNews($likes), 0, $limit) as $place => $id) {
            $out[$id] = ['score' => 1 / ($place + 1), 'because' => $id];
        }
        return $out;
    }
}
