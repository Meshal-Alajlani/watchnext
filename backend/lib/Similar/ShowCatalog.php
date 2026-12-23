<?php
declare(strict_types=1);

// The TV shows in our database, for the weekly builder.
final class ShowCatalog
{
    private const BATCH = 500;

    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, true>  IMDb ids of the anime, as keys */
    public function animeIds(): array
    {
        return array_fill_keys($this->db->query('SELECT item_id FROM anime')->fetchAll(PDO::FETCH_COLUMN), true);
    }

    /** The films shows can be linked to: everything we recommend as a movie. @return array<string, array{year: ?int, genres: list<string>}>  by IMDb id */
    public function films(): array
    {
        $films = [];
        foreach ($this->db->query(
            "SELECT i.id, i.year, i.genres FROM items i
             WHERE i.in_model = 1 OR EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method = 'new_films')"
        ) as $row) {
            $films[$row['id']] = [
                'year' => $row['year'] === null ? null : (int) $row['year'],
                'genres' => $row['genres'] ? explode('|', $row['genres']) : [],
            ];
        }
        return $films;
    }

    /**
     * Adds the new shows and brings the votes and genres of the others up to date. OMDb fills in the rest later.
     * @param array<string, array> $shows  from TvShows  @return int  how many are new
     */
    public function save(array $shows): int
    {
        $before = $this->count();
        $this->db->beginTransaction();
        foreach (array_chunk($shows, self::BATCH, true) as $batch) {
            $items = $facts = [];
            foreach ($batch as $id => $show) {
                $genres = implode('|', $show['genres']) ?: null;
                array_push($items, $id, mb_substr($show['name'], 0, 255), $show['year'], $genres);
                array_push($facts, $id, $genres, $show['votes']);
            }
            $row = static fn(string $values): string => implode(',', array_fill(0, count($batch), $values));
            $this->db->prepare("INSERT IGNORE INTO items (id, kind, title, year, genres) VALUES " . $row("(?, 'tv', ?, ?, ?)"))->execute($items);
            $this->db->prepare('INSERT INTO shows (item_id, genres, popularity) VALUES ' . $row('(?, ?, ?)')
                . ' ON DUPLICATE KEY UPDATE genres = VALUES(genres), popularity = VALUES(popularity)')->execute($facts);
        }
        $this->db->commit();
        return $this->count() - $before;
    }

    /** Takes the whole section out again. Titles somebody rated, saved or started stay. @return int  how many titles were deleted */
    public function remove(): int
    {
        $this->db->beginTransaction();
        $this->db->exec("DELETE FROM item_neighbors WHERE method = 'tv_similar'");
        $this->db->exec('DELETE n FROM anime_seasons n JOIN shows s ON s.item_id = n.item_id');
        $this->db->exec('DELETE t FROM anime_airing t JOIN shows s ON s.item_id = t.item_id');
        $deleted = $this->db->exec(
            "DELETE i FROM items i JOIN shows s ON s.item_id = i.id
             WHERE i.in_model = 0
               AND NOT EXISTS (SELECT 1 FROM ratings r WHERE r.item_id = i.id)
               AND NOT EXISTS (SELECT 1 FROM watchlist w WHERE w.item_id = i.id)
               AND NOT EXISTS (SELECT 1 FROM season_progress p WHERE p.item_id = i.id)
               AND NOT EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method = 'new_films')"
        );
        $this->db->exec('DELETE FROM shows');
        $this->db->commit();
        return $deleted;
    }

    private function count(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM shows')->fetchColumn();
    }
}
