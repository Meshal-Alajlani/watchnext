<?php
declare(strict_types=1);

// Combines several sources into one ranked list per film, by place instead of raw score (reciprocal rank
// fusion): the sources measure different things, so "3rd in both lists" can be compared but their numbers
// can't. A pair is judged only by the sources that know both films, so a film doesn't lose points because
// one source has nothing about it yet.
final class SimilarityMixer
{
    private const SMOOTHING = 10;              // higher = less difference between the first places

    /**
     * @param list<array{source: SimilaritySource, weight: float}> $sources
     * @param float $fame  how much a well-known film is preferred over an obscure one (0 = not at all)
     */
    public function __construct(private array $sources, private float $fame, private int $keep = 50)
    {
    }

    /** @return array<string, array<string, float>> film => [related film => score], best first */
    public function mix(array $films): array
    {
        $links = array_map(static fn(array $entry): array => $entry['source']->links($films), $this->sources);
        $boost = array_map(fn(array $film): float => max(1, $film['fame']) ** $this->fame, $films);

        $mixed = [];
        foreach ($films as $id => $_) {
            $points = [];
            $known = [];                       // the sources that know this film => their weight
            foreach ($this->sources as $i => ['weight' => $weight]) {
                if (!isset($links[$i][$id])) {
                    continue;
                }
                $known[$i] = $weight;
                arsort($links[$i][$id]);
                $place = 0;
                foreach ($links[$i][$id] as $other => $_strength) {
                    $points[$other] = ($points[$other] ?? 0.0) + $weight * self::SMOOTHING / (self::SMOOTHING + $place++);
                }
            }
            foreach ($points as $other => &$score) {
                $judges = 0.0;
                foreach ($known as $i => $weight) {
                    if (isset($links[$i][$other])) {
                        $judges += $weight;
                    }
                }
                $score *= $boost[$other] / $judges;
            }
            unset($score);
            if ($points) {
                arsort($points);
                $mixed[$id] = array_slice($points, 0, $this->keep, true);
            }
        }
        return $mixed;
    }
}
