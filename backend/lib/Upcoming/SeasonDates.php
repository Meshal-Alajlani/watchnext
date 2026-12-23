<?php
declare(strict_types=1);

// The next season of a show or an anime, or the next episode of a season that is running.
final class SeasonDates implements UpcomingSource
{
    public function __construct(private SeasonGuide $guide)
    {
    }

    public function among(array $ids): array
    {
        $today = date('Y-m-d');
        $coming = [];
        foreach ($this->guide->of($ids) as $id => ['latest' => $latest, 'next' => $next]) {
            if ($latest !== null && $latest['date'] === $today) {
                $coming[$id] = self::entry('season', $latest);             // it starts today, so it isn't "next" anymore
            } elseif ($next !== null) {
                $coming[$id] = self::entry($next['continues'] ? 'episode' : 'season', $next);
            }
        }
        return $coming;
    }

    private static function entry(string $what, array $season): array
    {
        return ['what' => $what, 'date' => $season['date'], 'season' => $season['season']];
    }
}
