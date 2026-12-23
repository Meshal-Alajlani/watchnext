<?php
declare(strict_types=1);

// A SimilaritySource that can also compare one kind of title with another: films with shows.
interface CrossSimilaritySource extends SimilaritySource
{
    /**
     * The shows most like each title.
     * @param array<string, array{page: ?string, plot?: ?string}> $titles  films or shows
     * @param array<string, array{page: ?string, plot?: ?string}> $shows
     * @return Generator<string, array<string, float>>  title => [show => how alike], best first
     */
    public function between(array $titles, array $shows): Generator;
}
