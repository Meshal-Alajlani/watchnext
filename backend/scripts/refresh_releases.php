<?php
// Asks OMDb again about the movies somebody liked or saved that aren't out yet, because release dates move. That's a
// handful of its 1,000 calls a day.
//     php scripts/refresh_releases.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

const MOST = 100;                       // movies in one run, the soonest first

$db = Database::connect();
$catalog = new CachedCatalog($db, new OmdbProvider((string) (Database::config()['omdb_key'] ?? '')), MOST);
$movies = new UpcomingList([new MovieDates($db)]);
$ids = array_slice(array_keys($movies->among((new FollowedTitles($db))->ofEveryone())), 0, MOST);

foreach (array_chunk($ids, 20) as $batch) {
    $catalog->refresh($batch);
}
if ($catalog->providerUnavailable) {
    echo "OMDb didn't answer (probably the daily limit).\n";
    exit(1);                            // so daily.php tries again tomorrow
}
echo count($ids) . " movies asked again\n";
