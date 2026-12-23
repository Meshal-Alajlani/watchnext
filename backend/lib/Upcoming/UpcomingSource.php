<?php
declare(strict_types=1);

// Strategy: one place that release dates come from. Another kind of date is another class like these, added to the list
// in public/index.php; nothing else changes.
interface UpcomingSource
{
    /**
     * Which of these titles have something coming, and what.
     * @param list<string> $ids
     * @return array<string, array{what: 'season'|'episode'|'movie', date: ?string, season: ?int}>
     *         by id. No date: it was only announced. Movies have no season.
     */
    public function among(array $ids): array;
}
