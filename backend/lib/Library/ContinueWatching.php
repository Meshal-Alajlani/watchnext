<?php
declare(strict_types=1);

// The shows and anime somebody started and hasn't finished. Finished means: their season or episode isn't out yet.
final class ContinueWatching
{
    public function __construct(private SeasonProgress $progress, private SeasonGuide $guide)
    {
    }

    /** @return list<string>  ids, last changed first */
    public function of(int $userId): array
    {
        $started = $this->progress->of($userId);
        $guide = $this->guide->of(array_keys($started));
        return array_values(array_filter(array_keys($started),
            static fn(string $id): bool => self::isOut($started[$id], $guide[$id] ?? null)));
    }

    private static function isOut(array $place, ?array $seasons): bool
    {
        $last = $seasons['latest']['season'] ?? 0;
        if ($place['season'] !== $last || $place['episode'] === null) {
            return $place['season'] <= $last;
        }
        return $place['episode'] <= $seasons['perSeason'][$last - 1];
    }
}
