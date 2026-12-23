<?php
// Reads the seasons of our shows and anime from TVmaze: how many there are, and what's coming next.
//     php scripts/refresh_seasons.php
// Only shows that changed on TVmaze since the last time are read again, so the daily run (scripts/daily.php)
// takes a minute. The first run reads all of them, about 50 minutes: TVmaze allows 2 calls a second.

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

ini_set('memory_limit', '512M');
$db = Database::connect();
$db->exec('SET SESSION wait_timeout = 28800');
$tvmaze = new TvMazeClient();
$store = new SeasonStore($db);

$outdated = $store->outdated($tvmaze->changes());
echo count($outdated) . " series changed on TVmaze\n";
$done = 0;
foreach ($tvmaze->shows(array_keys($outdated)) as $tvmazeId => $show) {
    $store->save($outdated[$tvmazeId], $show);
    if (++$done % 100 === 0) {
        echo "  read $done\n";
    }
}
$left = count($outdated) - $done;
echo $left === 0 ? "Seasons are up to date\n" : "$left shows didn't answer and are asked again next time; the rest is up to date\n";
