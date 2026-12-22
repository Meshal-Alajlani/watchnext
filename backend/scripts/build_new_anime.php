<?php
// Keeps the anime section current without training again. scripts/daily.php runs it once a week, on the server:
//     php scripts/build_new_anime.php
//   1. Adds series newer than the anime model, from TVmaze, and films from Wikipedia's lists of anime films.
//   2. Links them to the anime people already like, by what they are about (Wikipedia categories).
//   3. Remembers which TVmaze show each series is, for refresh_seasons.php.
// It only replaces the rows with methods "new_anime" and "new_anime_series"; the model's rows are never touched.

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

const MODEL_ENDS = '2025-01-01';        // the model's ratings end in 2025, so it only knows some of that year's anime
const FAME = 0.3;                       // how much a well-known anime is preferred over an obscure one
const TRUST = 0.5;                      // how much a new anime counts next to the model's own picks

ini_set('memory_limit', '768M');
$started = microtime(true);
$say = static function (string $text) use ($started): void {
    printf("[%4d s] %s\n", microtime(true) - $started, $text);
};
$cache = __DIR__ . '/../cache';
if (!is_dir($cache)) {
    mkdir($cache, 0700);
}
$db = Database::connect();
$db->exec('SET SESSION wait_timeout = 28800');   // keep the connection open during the downloads
Database::createTables($db);
$wikimedia = new WikimediaClient();
$categories = new WikipediaCategories($wikimedia, "$cache/anime_categories.json");
$catalog = new AnimeCatalog($db);

// 1. What we have, and what is new.
$ours = $catalog->all();
$series = array_filter($ours, static fn(array $anime): bool => $anime['kind'] === 'tv');
$shows = new AnimeShows(new TvMazeClient(), array_fill_keys(array_keys($series), true));
$matches = $shows->match($series);
$say(count($matches) . ' of our ' . count($series) . ' series are on TVmaze');
$known = array_fill_keys(array_column($matches, 'id'), true);
$newSeries = array_filter(
    array_diff_key($shows->startedBetween(MODEL_ENDS, date('Y-m-d')), $ours),
    static fn(array $show): bool => !isset($known[$show['id']])
);
$newFilms = array_diff_key((new AnimeFilms($wikimedia))->since((int) substr(MODEL_ENDS, 0, 4)), $ours);
$say(count($newSeries) . ' new series, ' . count($newFilms) . ' new films');

// 2. Which Wikipedia page each one has, and what it says.
$names = array_map(static fn(array $anime): array => $anime['names'], $ours);
foreach ($matches as $id => $show) {
    $names[$id][] = $show['name'];
}
foreach ($newSeries as $id => $show) {
    $names[$id] = [$show['name']];
}
foreach ($newFilms as $id => $film) {
    $names[$id] = [$film['page']];
}
$changing = $newSeries + $newFilms + array_filter($ours, static fn(array $anime): bool => !$anime['inModel']);
$pages = (new AnimePages($categories))->find($names, array_fill_keys(array_keys($changing), true),
    static fn(int $done, int $all) => $done % 1000 === 0 ? $say("pages: $done of $all") : null);
$say(count($pages) . ' of ' . count($names) . ' have a Wikipedia page');

// 3. Save the new ones and their links.
$say($catalog->addSeries($newSeries) . ' series and ' . $catalog->addFilms($newFilms) . ' films added');
$anime = [];
foreach ($pages as $id => $page) {
    $anime[$id] = ['page' => $page, 'fame' => $matches[$id]['fame'] ?? $newSeries[$id]['fame'] ?? 30];
}
$mixer = new SimilarityMixer([['source' => new CategorySource($categories, AnimeCatalog::NOISE), 'weight' => 1.0]], FAME);
$links = (new NewFilmLinks($db, $mixer, TRUST, 'anime_ease'))->build($anime);
$store = new NeighborStore($db);
$say($store->replace('new_anime', $links) . ' links saved');
$say($store->replace('new_anime_series', $catalog->stories(array_keys($changing))) . ' links inside a story');
$say((new SeasonStore($db))->link($matches + $newSeries) . ' series linked to TVmaze, peak memory '
    . round(memory_get_peak_usage() / 1048576) . ' MB');
