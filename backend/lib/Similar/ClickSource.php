<?php
declare(strict_types=1);

// What people look at together: how often readers went from one film's Wikipedia page to another's.
// Real behaviour, and it exists for new films too.
final class ClickSource implements SimilaritySource
{
    private const DOUBT = 300;                 // clicks a film needs before its numbers are trusted

    public function __construct(private WikipediaClicks $clicks)
    {
    }

    public function links(array $films): array
    {
        $idOf = array_flip(array_map(static fn(array $film): string => $film['page'], $films));
        $links = [];
        foreach ($this->clicks->between($idOf) as [$from, $to, $count]) {
            // Both directions count: whoever goes from A to B is interested in both.
            $links[$from][$to] = ($links[$from][$to] ?? 0) + $count;
            $links[$to][$from] = ($links[$to][$from] ?? 0) + $count;
        }
        $total = array_map('array_sum', $links);
        foreach ($links as $id => &$list) {
            foreach ($list as $other => &$score) {
                // Divided by how busy both pages are, so a famous film isn't related to everything.
                $score = $score / sqrt(($total[$id] + self::DOUBT) * ($total[$other] + self::DOUBT));
            }
            unset($score);
        }
        return $links;
    }
}
