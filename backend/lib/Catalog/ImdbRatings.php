<?php
declare(strict_types=1);

// IMDb's own ratings: the rating of every title and every episode, new each day.
// So ratings don't have to wait for OMDb, which only answers 1,000 questions a day.
final class ImdbRatings
{
    /** @param array<string, mixed> $wanted  IMDb ids as keys  @return array<string, int>  how many people voted, for titles with $atLeast votes */
    public function votes(array $wanted, int $atLeast): array
    {
        $found = [];
        foreach ($this->withVotes($wanted) as $id => [, $votes]) {
            if ($votes >= $atLeast) {
                $found[$id] = $votes;
            }
        }
        return $found;
    }

    /** @param array<string, mixed> $wanted  IMDb ids as keys  @return Generator<string, array{float, int}>  IMDb id => [rating, votes] */
    public function withVotes(array $wanted): Generator
    {
        $file = new ImdbFile('title.ratings.tsv.gz', ['tconst', 'averageRating', 'numVotes'], atLeast: 1_000_000);
        foreach ($file->rows() as [$id, $rating, $votes]) {
            if (array_key_exists($id, $wanted)) {
                yield $id => [(float) $rating, (int) $votes];
            }
        }
    }
}
