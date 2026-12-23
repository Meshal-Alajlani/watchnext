<?php
// Builds the TV section: which shows there are, and which movies and shows each one goes with.
// scripts/daily.php runs it once a week, on the server (Linux: it uses curl, gzip and grep):
//     php scripts/build_tv.php
//   1. Takes the well-known shows from TVmaze. A new show joins once 3,000 people voted for it on IMDb.
//   2. Links them to movies and to each other (ShowMatcher): who liked both (data/tv_viewers.csv, made once by
//      tools/tv_viewers), and for new shows what they are about, from Wikipedia.
//   3. Remembers which TVmaze show each one is, for refresh_seasons.php.
// It only replaces the rows with method "tv_similar"; movies and anime are never touched.
//
// To take the whole section out again (titles somebody rated or saved stay):
//     php scripts/build_tv.php --remove

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

// Who made or showed it, and when: true, but not what it is about.
const NOISE = '/debuts|endings|original programming|original films|(television|TV) (shows|series) by|(produced|directed|written|created|distributed|scores?|screenplays?) by'
    . '|episodes|soundtrack|impact of|revived after|cancel|spin-?offs|adapted into|syndicat/i';

// "Television series about organized crime" and "Streaming shows about organized crime" are the same subject.
const SAME = '/\b(television|TV|web|streaming|live-action|series|shows?|mini-?series|program(me)?s?|serials?|sitcoms?)\b ?/i';

ini_set('memory_limit', '1G');
$started = microtime(true);
$say = static function (string $text) use ($started): void {
    printf("[%4d s] %s\n", microtime(true) - $started, $text);
};
$db = Database::connect();
$db->exec('SET SESSION wait_timeout = 28800');   // keep the connection open during the downloads
Database::createTables($db);
$catalog = new ShowCatalog($db);
if (isset(getopt('', ['remove'])['remove'])) {
    exit("TV section removed ({$catalog->remove()} titles deleted).\n");
}

$cache = __DIR__ . '/../cache';
if (!is_dir($cache)) {
    mkdir($cache, 0700);
}
$wikimedia = new WikimediaClient();
$categories = new WikipediaCategories($wikimedia, "$cache/tv_categories.json");
$articles = new WikipediaArticles($wikimedia, "$cache/tv_articles.json");
$clicks = new WikipediaClicks($cache, 'tv-clicks');

// 1. Which shows.
$films = $catalog->films();
$shows = (new TvShows(new TvMazeClient(), new ImdbRatings()))->all($catalog->animeIds(), $films);
$say(count($shows) . ' shows');

// 2. What Wikipedia says about them. Pages of recent shows are still being written, so they are read again.
$pages = (new WikidataTitles($wikimedia))->describe(array_keys($shows + $films));
$ofShows = array_column(array_intersect_key($pages, $shows), 'page');
$recent = array_filter($shows + $films, static fn(array $title): bool => $title['year'] >= (int) date('Y') - 1);
$ofRecent = array_column(array_intersect_key($pages, $recent), 'page');
$say(count($ofShows) . ' of them have a Wikipedia page');
$progress = static fn(string $what): Closure =>
    static fn(int $done, int $all) => $done % 1000 === 0 || $done === $all ? $say("$what: $done of $all") : null;
$categories->refresh($ofShows, array_values(array_intersect($ofRecent, $ofShows)), $progress('categories'));
$articles->refresh(array_column($pages, 'page'), $ofRecent, $progress('articles'));
$clicks->refreshLatest(array_column($pages, 'page'));
$say('clicks ready');

// 3. Link and save.
$match = new GenreMatch($shows + $films);
$topics = new CategorySource($categories, NOISE, SAME);
$likeness = new ShowLikeness(new ArticleSource($articles), $topics, new ClickSource($clicks), $match);
$matcher = new ShowMatcher(new Viewers(__DIR__ . '/../data/tv_viewers.csv'), $likeness, $match);
$filmLinks = (new NeighborLinks($db, ['ease', 'new_films']))->of(array_keys($films));
$links = iterator_to_array($matcher->links($shows, $pages, $films, $filmLinks));
$say(count($links) . ' titles linked');
$say($catalog->save($shows) . ' new shows added');
$say((new NeighborStore($db))->replace('tv_similar', $links) . ' links saved');
$say((new SeasonStore($db))->link($shows) . ' shows linked to TVmaze, peak memory ' . round(memory_get_peak_usage() / 1048576) . ' MB');
