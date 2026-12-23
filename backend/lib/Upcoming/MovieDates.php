<?php
declare(strict_types=1);

// Movies that aren't out yet, by the release date OMDb gave us. Without a date, a movie counts as announced when it is
// from this year or later and nobody has rated it on IMDb.
final class MovieDates implements UpcomingSource
{
    public function __construct(private PDO $db)
    {
    }

    public function among(array $ids): array
    {
        $today = new DateTimeImmutable('today');
        $coming = [];
        foreach ($this->recent($ids, (int) $today->format('Y')) as $movie) {
            $date = self::day($movie['released']);
            $announced = $date === null && $movie['imdb_rating'] === null && (int) $movie['year'] >= (int) $today->format('Y');
            if ($announced || ($date !== null && $date >= $today)) {
                $coming[$movie['id']] = ['what' => 'movie', 'date' => $date?->format('Y-m-d'), 'season' => null];
            }
        }
        return $coming;
    }

    /** Only these can still be coming. Last year's too: a movie's year is often a festival's, before it is out. */
    private function recent(array $ids, int $year): array
    {
        if (!$ids) {
            return [];
        }
        $movies = $this->db->prepare(
            'SELECT id, year, imdb_rating, JSON_VALUE(omdb_json, \'$.Released\') AS released
             FROM items WHERE kind = \'movie\' AND year >= ? AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')'
        );
        $movies->execute([$year - 1, ...$ids]);
        return $movies->fetchAll();
    }

    /** @param ?string $released  "18 Dec 2026", or "N/A" */
    private static function day(?string $released): ?DateTimeImmutable
    {
        return DateTimeImmutable::createFromFormat('!d M Y', (string) $released) ?: null;
    }
}
