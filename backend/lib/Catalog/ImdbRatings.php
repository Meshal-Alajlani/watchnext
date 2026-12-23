<?php
declare(strict_types=1);

// IMDb's own ratings file. IMDb publishes it every day, free for personal use, with the rating of every title.
// So ratings don't have to wait for OMDb, which only answers 1,000 questions a day.
final class ImdbRatings
{
    private const FILE = 'https://datasets.imdbws.com/title.ratings.tsv.gz';
    private const HEADER = "tconst\taverageRating\tnumVotes";
    private const AT_LEAST = 1_000_000;        // the file has more titles than this; fewer means it was cut off

    /** @param array<string, mixed> $wanted  IMDb ids as keys  @return array<string, float>  those that have a rating */
    public function of(array $wanted): array
    {
        $found = [];
        foreach ($this->titles($wanted) as $id => [$rating]) {
            $found[$id] = (float) $rating;
        }
        return $found;
    }

    /** @param array<string, mixed> $wanted  IMDb ids as keys  @return array<string, int>  how many people voted, for titles with $atLeast votes */
    public function votes(array $wanted, int $atLeast): array
    {
        $found = [];
        foreach ($this->titles($wanted) as $id => [, $votes]) {
            if ((int) $votes >= $atLeast) {
                $found[$id] = (int) $votes;
            }
        }
        return $found;
    }

    /** @return Generator<string, array{string, string}>  IMDb id => [rating, votes] */
    private function titles(array $wanted): Generator
    {
        $file = fopen('compress.zlib://' . self::FILE, 'r');   // unpacked while it is read, never saved
        if (trim((string) fgets($file)) !== self::HEADER) {
            throw new RuntimeException('The ratings file of IMDb looks different than before');
        }
        for ($lines = 0; ($line = fgets($file)) !== false; $lines++) {
            [$id, $rating, $votes] = explode("\t", $line);
            if (array_key_exists($id, $wanted)) {
                yield $id => [$rating, $votes];
            }
        }
        fclose($file);
        if ($lines < self::AT_LEAST) {
            throw new RuntimeException("The ratings file of IMDb ended after $lines titles");
        }
    }
}
