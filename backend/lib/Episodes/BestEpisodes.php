<?php
declare(strict_types=1);

// Picks the episodes of a show that stand out, for "One of its best episodes is 4 away".
final class BestEpisodes
{
    private const SHARE = 0.1;                 // of a show's episodes, about this many are its best
    private const LEAST = 8.5;                 // a weaker rating is never announced
    private const ABOVE = 0.5;                 // and it is this much better than the show's average

    /**
     * @param list<array{season: int, episodes: list<array{number: int, rating: ?float}>}> $rated  from EpisodeRatings
     * @param ?list<int> $perSeason  how many episodes are out in season 1, 2 and so on, from SeasonGuide
     * @return list<array{season: int, episode: int, rating: float}>  in the order they are watched
     */
    public static function of(array $rated, ?array $perSeason): array
    {
        $ratings = array_column(array_merge(...array_column($rated, 'episodes')), 'rating');
        $ratings = array_filter($ratings, static fn(int|float|null $rating): bool => $rating !== null);
        if (!$ratings || !$perSeason) {
            return [];
        }
        $least = self::least($ratings);
        $best = [];
        foreach (self::countedAlike($rated, $perSeason) as ['season' => $season, 'episodes' => $episodes]) {
            foreach ($episodes as ['number' => $number, 'rating' => $rating]) {
                if ($rating !== null && $rating >= $least) {
                    $best[] = ['season' => $season, 'episode' => $number, 'rating' => $rating];
                }
            }
        }
        return $best;
    }

    /** The rating an episode needs. Episodes with the same rating are all in or all out. @param non-empty-array<float> $ratings */
    private static function least(array $ratings): float
    {
        rsort($ratings);
        $room = (int) ceil(count($ratings) * self::SHARE);
        $least = $ratings[0];                  // the highest rating always counts, however many episodes have it
        foreach ($ratings as $i => $rating) {
            if ($rating !== ($ratings[$i + 1] ?? null) && $i < $room) {
                $least = $rating;
            }
        }
        return max($least, self::LEAST, array_sum($ratings) / count($ratings) + self::ABOVE);
    }

    /**
     * The seasons that IMDb and we cut up the same way, up to the first difference. After that, the same number could be
     * another episode, and a wrong count is worse than none.
     */
    private static function countedAlike(array $rated, array $perSeason): array
    {
        foreach ($perSeason as $i => $count) {
            $season = $rated[$i] ?? null;
            if ($season === null || $season['season'] !== $i + 1 || end($season['episodes'])['number'] !== $count) {
                return array_slice($rated, 0, $i);
            }
        }
        return array_slice($rated, 0, count($perSeason));
    }
}
