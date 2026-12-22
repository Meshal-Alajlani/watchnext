<?php
// Adds films newer than our trained model, and links them to the others so they get recommended. No training:
// the links come from what each film is about (Wikipedia categories) and what readers open together (clicks).
// Run it on the server once a month (Linux: it uses curl, gzip and grep):
//     php scripts/build_similar.php
// The first time, to add every well-known film since 2019:
//     php scripts/build_similar.php --since=2019
//
// It only adds films and replaces the rows with method "new_films"; the model's rows are never touched.
// The site uses them when config.php has 'similar_methods' => ['ease', 'new_films'].

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

// The numbers to tune. Change one and run the script again.
const CATEGORIES_WEIGHT = 1.0;
const CLICKS_WEIGHT = 1.0;
const FAME = 0.3;                       // how much a well-known film is preferred over an obscure one
const TRUST = 0.5;                      // how much a new film counts next to the model's own picks

ini_set('memory_limit', '512M');
$started = microtime(true);
$say = static function (string $text) use ($started): void {
    printf("[%4d s] %s\n", microtime(true) - $started, $text);
};
$lastYear = (int) date('Y') - 1;
$since = (int) (getopt('', ['since:'])['since'] ?? $lastYear);
$cache = __DIR__ . '/../cache';
if (!is_dir($cache)) {
    mkdir($cache, 0700);
}

$db = Database::connect();
$db->exec('SET SESSION wait_timeout = 28800');   // keep the connection open during the long downloads
$wikimedia = new WikimediaClient();
$categories = new WikipediaCategories($wikimedia, "$cache/categories.json");
$clicks = new WikipediaClicks($cache);

// 1. Which films.
$list = new FilmList($db, $wikimedia);
$films = $list->load($since);
$say(count($films) . ' films');

// 2. What Wikipedia says about them. Pages of recent films are still being written, so they are read again.
$pages = array_column($films, 'page');
$recent = array_column(array_filter($films, static fn(array $film): bool => $film['year'] >= $lastYear), 'page');
$categories->refresh($pages, $recent, static fn(int $done, int $all) => $say("categories: $done of $all"));
foreach (['-1 month', '-2 months'] as $ago) {    // the last month may not be published yet
    $month = date('Y-m', strtotime("first day of $ago"));
    if ($clicks->refresh($month, array_fill_keys(str_replace(' ', '_', $pages), true))) {
        $say("clicks of $month ready");
        break;
    }
}

// 3. Link the new films and save.
$mixer = new SimilarityMixer([
    ['source' => new CategorySource($categories), 'weight' => CATEGORIES_WEIGHT],
    ['source' => new ClickSource($clicks), 'weight' => CLICKS_WEIGHT],
], FAME);
$links = (new NewFilmLinks($db, $mixer, TRUST))->build($films);
$say($list->saveNew($films) . ' new films added');
$say((new NeighborStore($db))->replace('new_films', $links) . ' links saved, peak memory ' . round(memory_get_peak_usage() / 1048576) . ' MB');
