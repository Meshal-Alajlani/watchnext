<?php
declare(strict_types=1);

// One row of a page before its movies are chosen: who recommends, from which likes, and when it's worth showing.
final readonly class FeedRow
{
    /** @param list<string> $likes  liked ids to recommend from, newest first */
    public function __construct(
        public string $key,                    // 'picked', or 'because:tt0816692'; the part before ':' sets its place
        public string $title,
        public string $source,                 // where it came from, for the label next to the title
        public Recommender $recommender,
        public array $likes = [],
        public int $minimum = 3,               // with fewer movies the row is left out
        public bool $showBecause = false,      // say under each movie which like led to it
    ) {
    }
}
