<?php
declare(strict_types=1);

// One of the files IMDb publishes every day, free for personal use (https://developer.imdb.com/non-commercial-datasets/).
// It is unpacked while it is read, line by line, and never saved.
final readonly class ImdbFile
{
    private const FOLDER = 'https://datasets.imdbws.com/';

    /**
     * @param list<string> $columns
     * @param int $atLeast  the file has more lines than this; fewer means it was cut off
     */
    public function __construct(private string $name, private array $columns, private int $atLeast)
    {
    }

    /** @return Generator<int, list<string>>  the columns of each line. An empty one is \N */
    public function rows(): Generator
    {
        $file = fopen('compress.zlib://' . self::FOLDER . $this->name, 'r');
        if (trim((string) fgets($file)) !== implode("\t", $this->columns)) {
            throw new RuntimeException("$this->name of IMDb looks different than before");
        }
        for ($lines = 0; ($line = fgets($file)) !== false; $lines++) {
            yield explode("\t", rtrim($line, "\n"));
        }
        fclose($file);
        if ($lines < $this->atLeast) {
            throw new RuntimeException("$this->name of IMDb ended after $lines lines");
        }
    }
}
