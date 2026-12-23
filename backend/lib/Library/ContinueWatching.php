<?php
declare(strict_types=1);

// The shows and anime somebody started and hasn't finished. Finished means: their season isn't out yet.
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
            static fn(string $id): bool => $started[$id] <= ($guide[$id]['latest']['season'] ?? 0)));
    }
}
