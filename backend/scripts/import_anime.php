<?php
// Loads the anime model's two CSV files (from colab/Anime_Model.ipynb) into MySQL.
//     php scripts/import_anime.php --data=<folder with anime_items.csv and anime_neighbors.csv>
// Safe to run again after training again. It never touches the movie model, users, ratings or watchlists.
//
// To take the whole anime section out again (titles somebody rated or saved stay):
//     php scripts/import_anime.php --remove

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

const BATCH = 500;                      // rows per INSERT statement

ini_set('memory_limit', '512M');
$options = getopt('', ['data:', 'remove']);
$started = microtime(true);
$db = Database::connect();
Database::createTables($db);

if (isset($options['remove'])) {
    $db->beginTransaction();
    $db->exec("DELETE FROM item_neighbors WHERE method IN ('anime_ease', 'anime_series', 'new_anime', 'new_anime_series')");
    $items = $db->exec(
        "DELETE i FROM items i JOIN anime a ON a.item_id = i.id
         WHERE i.in_model = 0
           AND NOT EXISTS (SELECT 1 FROM ratings r WHERE r.item_id = i.id)
           AND NOT EXISTS (SELECT 1 FROM watchlist w WHERE w.item_id = i.id)
           AND NOT EXISTS (SELECT 1 FROM season_progress p WHERE p.item_id = i.id)
           AND NOT EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method = 'new_films')"
    );
    $db->exec('DELETE FROM anime_seasons');
    $db->exec('DELETE FROM anime_airing');
    $db->exec('DELETE FROM anime');
    $db->commit();
    exit("Anime section removed ($items titles deleted).\n");
}

$folder = rtrim($options['data'] ?? dirname(__DIR__, 2), '/\\');

// 1. Read everything first, so a broken file changes nothing.
$columns = ['imdb_id', 'kind', 'format', 'title', 'other_title', 'year', 'episodes', 'genres', 'franchise', 'score', 'popularity'];
$anime = [];
foreach (CsvFile::rows("$folder/anime_items.csv", $columns) as $row) {
    $anime[$row['imdb_id']] = $row;
}
uasort($anime, static fn(array $a, array $b): int => (int) $b['popularity'] <=> (int) $a['popularity']);
$similar = [];
foreach (CsvFile::rows("$folder/anime_neighbors.csv", ['imdb_id', 'neighbor_imdb_id', 'score']) as $row) {
    if (!isset($anime[$row['imdb_id']], $anime[$row['neighbor_imdb_id']])) {
        throw new RuntimeException("anime_neighbors.csv has an id that is not in anime_items.csv: {$row['imdb_id']}");
    }
    $similar[$row['imdb_id']][$row['neighbor_imdb_id']] = (float) $row['score'];
}

// 2. Titles. One the movie model knows, like Spirited Away, stays exactly as it is.
$orNull = static fn(string $value): ?string => $value === '' ? null : $value;
$insert = static function (string $into, array $rows, string $ifExists = '') use ($db): void {
    foreach (array_chunk($rows, BATCH) as $batch) {
        $row = '(' . implode(',', array_fill(0, count($batch[0]), '?')) . ')';
        $db->prepare("$into VALUES " . implode(',', array_fill(0, count($batch), $row)) . " $ifExists")->execute(array_merge(...$batch));
    }
};
$items = $facts = $stories = [];
$rank = 0;
foreach ($anime as $id => $row) {
    $genres = $orNull($row['genres']);
    $items[] = [$id, $row['kind'], mb_substr($row['title'], 0, 255), $orNull($row['year']), $genres];
    $facts[] = [$id, $row['format'], $orNull($row['other_title']), $orNull($row['episodes']), $genres,
        $orNull($row['score']), (int) $row['popularity'], ++$rank];
    if ($row['franchise'] !== '') {
        $stories[$row['franchise']][] = $id;
    }
}
$db->beginTransaction();
$insert('INSERT INTO items (id, kind, title, year, genres)', $items,
    'ON DUPLICATE KEY UPDATE year = IF(in_model = 1, year, COALESCE(VALUES(year), year))');
$db->exec('DELETE FROM anime WHERE popularity > 0');      // the ones build_new_anime.php added stay
$insert('REPLACE INTO anime (item_id, format, other_title, episodes, genres, score, popularity, popularity_rank)', $facts);
$db->commit();
echo count($anime) . " series and films\n";

// 3. What to recommend: the model's lists, and the other parts of the same story.
$most = max(1, (int) reset($anime)['popularity']);
$sameStory = [];
foreach ($stories as $ids) {
    foreach ($ids as $id) {
        foreach (array_diff($ids, [$id]) as $other) {
            $sameStory[$id][$other] = max(0.0001, round((int) $anime[$other]['popularity'] / $most, 4));
        }
    }
}
$store = new NeighborStore($db);
echo $store->replace('anime_ease', $similar) . " links from the model\n";
echo $store->replace('anime_series', $sameStory) . " links inside a story\n";
printf("Done in %.1f s\n", microtime(true) - $started);
