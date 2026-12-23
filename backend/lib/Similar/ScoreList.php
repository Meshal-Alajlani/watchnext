<?php
declare(strict_types=1);

// What we do with lists of [title => score] everywhere: take the best, add lists up, put them on one scale.
final class ScoreList
{
    /** The highest scores first. */
    public static function best(array $list, int $count): array
    {
        arsort($list);
        return array_slice($list, 0, $count, true);
    }

    /** Adds up several lists, each with a weight. @param list<array{array<string, float>, float}> $lists */
    public static function mix(array $lists): array
    {
        $sum = [];
        foreach ($lists as [$list, $weight]) {
            foreach ($weight > 0 ? $list : [] as $id => $score) {
                $sum[$id] = ($sum[$id] ?? 0.0) + $score * $weight;
            }
        }
        return $sum;
    }

    /** Puts lists on the same scale: the 5th best is 1. (The very best can be far ahead of the rest.) @param array $list  best first */
    public static function even(array $list): array
    {
        $measure = array_values($list)[min(4, max(0, count($list) - 1))] ?? 0.0;
        return $measure > 0 ? array_map(static fn(float $score): float => $score / $measure, $list) : $list;
    }

    /** Multiplies every score by the weight of its title, and puts the best first again. */
    public static function weighted(array $list, array $weights): array
    {
        foreach ($list as $id => &$score) {
            $score *= $weights[$id];
        }
        unset($score);
        arsort($list);
        return $list;
    }
}
