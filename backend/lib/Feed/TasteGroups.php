<?php
declare(strict_types=1);

// Splits somebody's likes into the different things they enjoy: mob stories, sitcoms, detectives. One average of
// everything would recommend what is a bit like all of them and really like none.
// Two titles belong together when they are linked to the same shows.
final class TasteGroups
{
    private const ALIKE = 0.22;                // how much of the links must be the same, from 0 to 1

    /**
     * @param array<string, array<string, float>> $links  like => its links, newest like first
     * @return list<list<string>>  the biggest group first; newest like first in each group
     */
    public static function of(array $links): array
    {
        $groups = [];                          // [its likes, all their links added up, the squared length of that sum]
        foreach (array_filter($links) as $id => $list) {
            $list = self::scaled($list);
            $closest = null;
            $most = self::ALIKE;
            foreach ($groups as $i => [, $sum, $squared]) {
                $alike = self::shared($list, $sum) / sqrt($squared);
                if ($alike >= $most) {
                    [$closest, $most] = [$i, $alike];
                }
            }
            if ($closest === null) {
                $groups[] = [[$id], $list, 1.0];
                continue;
            }
            $groups[$closest][0][] = $id;
            // (a + b)² = a² + 2ab + b², so the length follows the sum without adding everything up again.
            $groups[$closest][2] += 2 * $most * sqrt($groups[$closest][2]) + 1.0;
            foreach ($list as $other => $score) {
                $groups[$closest][1][$other] = ($groups[$closest][1][$other] ?? 0.0) + $score;
            }
        }
        // The sort keeps the order of ties, so the group with the newest like wins.
        usort($groups, static fn(array $a, array $b): int => count($b[0]) <=> count($a[0]));
        return array_column($groups, 0);
    }

    /** The part of the links that both have. Divided by the lengths of both, it goes from 0 (none) to 1 (the same). */
    private static function shared(array $scaled, array $sum): float
    {
        $shared = 0.0;
        foreach (array_intersect_key($scaled, $sum) as $id => $score) {
            $shared += $score * $sum[$id];
        }
        return $shared;
    }

    /** The same links with length 1, so a like with many strong links doesn't weigh more than another. */
    private static function scaled(array $links): array
    {
        $length = sqrt(array_sum(array_map(static fn(float $score): float => $score ** 2, $links)));
        return array_map(static fn(float $score): float => $score / $length, $links);
    }
}
