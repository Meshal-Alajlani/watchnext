<?php
declare(strict_types=1);

// Puts the ratings of single episodes together into seasons.
final class RatedSeasons
{
    private const ENOUGH_VOTES = 20;           // with fewer, a rating says little and isn't shown

    /**
     * @param array<string, string> $places  from ImdbEpisodes
     * @param iterable<string, array{float, int}> $ratings  episode id => [rating, votes], from ImdbRatings
     * @return array<string, array<int, array<int, ?float>>>  series => season => episode => rating, in order. Null: too few votes.
     */
    public static function of(array $places, iterable $ratings): array
    {
        $series = [];
        foreach ($ratings as $id => [$rating, $votes]) {
            [$show, $season, $episode] = explode(' ', $places[$id]);
            $series[$show][(int) $season][(int) $episode] = $votes >= self::ENOUGH_VOTES
                ? $rating
                : $series[$show][(int) $season][(int) $episode] ?? null;   // IMDb has a few episodes twice
        }
        return array_filter(array_map(self::inOrder(...), $series));
    }

    /** @param array<int, array<int, ?float>> $seasons  @return array<int, array<int, ?float>>  without the seasons that have no rating to show */
    private static function inOrder(array $seasons): array
    {
        $seasons = array_filter($seasons, static fn(array $episodes): bool => max($episodes) !== null);
        ksort($seasons);
        foreach ($seasons as &$episodes) {
            ksort($episodes);
        }
        return $seasons;
    }
}
