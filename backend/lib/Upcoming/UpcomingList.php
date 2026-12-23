<?php
declare(strict_types=1);

// Puts the dates of all sources in one list, soonest first. What was only announced comes last.
final class UpcomingList
{
    private const NO_DATE = '9999';

    /** @param list<UpcomingSource> $sources */
    public function __construct(private array $sources)
    {
    }

    /** @param list<string> $ids  @return array<string, array>  by id, as UpcomingSource describes it */
    public function among(array $ids): array
    {
        $coming = [];
        foreach ($this->sources as $source) {
            $coming += $source->among($ids);
        }
        uasort($coming, static fn(array $a, array $b): int => ($a['date'] ?? self::NO_DATE) <=> ($b['date'] ?? self::NO_DATE));
        return $coming;
    }
}
