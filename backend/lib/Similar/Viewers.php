<?php
declare(strict_types=1);

// Who watches both: which shows were liked by the people who liked a film or another show, compared with how
// popular each is. Counted once from public Amazon reviews (tools/tv_viewers), so it knows nothing about shows
// from late 2023 on. ShowMatcher fills that in.
final class Viewers
{
    /** @var array<string, float>  title => how many people liked it. Somebody who likes everything counts less. */
    private array $likes = [];

    /** @var array<string, array<string, float>>  title => [show => strength], strongest first */
    private array $links = [];

    /** @param string $file  tv_viewers.csv, with the columns imdb_id, likes, show_imdb_id and score */
    public function __construct(string $file)
    {
        foreach (CsvFile::rows($file, ['imdb_id', 'likes', 'show_imdb_id', 'score']) as $row) {
            $this->likes[$row['imdb_id']] = (float) $row['likes'];
            $this->links[$row['imdb_id']][$row['show_imdb_id']] = (float) $row['score'];
        }
    }

    public function likes(string $id): float
    {
        return $this->likes[$id] ?? 0.0;
    }

    /** @return array<string, float> */
    public function links(string $id): array
    {
        return $this->links[$id] ?? [];
    }
}
