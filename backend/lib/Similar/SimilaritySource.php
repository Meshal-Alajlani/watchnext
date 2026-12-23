<?php
declare(strict_types=1);

// Strategy interface: one way of telling which films or shows belong together without anyone's ratings
// (Wikipedia categories, reader clicks). SimilarityMixer combines any number of them, so a source can be added,
// removed or given another weight without touching the others.
interface SimilaritySource
{
    /**
     * @param array<string, array{page: string, year: ?int, fame: int}> $films  keyed by IMDb id
     * @return array<string, array<string, float>>  film => [related film => strength]. Any
     *         positive scale works, and links go both ways: if A is in the answer, so is everything it is
     *         linked to. A film the source knows nothing about has no key.
     */
    public function links(array $films): array;
}
