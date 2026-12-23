<?php
declare(strict_types=1);

// How well two titles fit together by genre and by year. A rare genre they share (Western) says more than a common
// one (Drama). Films and shows come from different databases, so genres that mean the same count as one.
final class GenreMatch
{
    private const SAME = ['Children' => 'Family', 'Musical' => 'Music', 'Film-Noir' => 'Crime', 'Supernatural' => 'Fantasy', 'Espionage' => 'Thriller'];

    /** @var array<string, array<string, float>>  "Crime|Drama" => how much each genre says, together 1 (as a vector) */
    private array $weights = [];

    /** @var array<string, array<string, float>>  results, because the same combinations come back thousands of times */
    private array $known = [];

    /** @param array<string, array{genres: list<string>, year: ?int}> $titles  everything that will be compared */
    public function __construct(array $titles)
    {
        $counts = array_count_values(array_merge(...array_values(array_map(self::genres(...), $titles))));
        foreach ($titles as $title) {
            $weights = [];
            foreach (self::genres($title) as $genre) {
                $weights[$genre] = log(1 + count($titles) / $counts[$genre]);
            }
            $length = sqrt(array_sum(array_map(static fn(float $weight): float => $weight ** 2, $weights)));
            $this->weights[self::key($title)] = array_map(static fn(float $weight): float => $weight / $length, $weights);
        }
    }

    /** From 0 (no genre in common) to 1 (exactly the same genres). */
    public function genre(array $a, array $b): float
    {
        [$x, $y] = [self::key($a), self::key($b)];
        if (!isset($this->known[$x][$y])) {
            $match = 0.0;
            foreach (array_intersect_key($this->weights[$x], $this->weights[$y]) as $genre => $weight) {
                $match += $weight * $this->weights[$y][$genre];
            }
            $this->known[$x][$y] = $match;
        }
        return $this->known[$x][$y];
    }

    /** 1 for the same year, and less for every year between them. $years: how many it takes to fall to about a third. */
    public function era(array $a, array $b, int $years): float
    {
        return $a['year'] && $b['year'] ? exp(-abs($a['year'] - $b['year']) / $years) : 0.5;
    }

    /** @return list<string> */
    private static function genres(array $title): array
    {
        return array_values(array_unique(array_map(static fn(string $genre): string => self::SAME[$genre] ?? $genre, $title['genres'])));
    }

    /** Titles with the same key have the same genres. */
    public static function key(array $title): string
    {
        return implode('|', $title['genres']);
    }
}
