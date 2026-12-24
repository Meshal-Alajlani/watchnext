<?php
// Brings the IMDb rating of every episode of our shows and anime up to date, from the files IMDb publishes each day.
// Takes seconds, and asks nobody else.
//     php scripts/refresh_episodes.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

ini_set('memory_limit', '512M');
$db = Database::connect();
$series = $db->query("SELECT item_id FROM shows UNION SELECT item_id FROM anime WHERE format <> 'MOVIE'")->fetchAll(PDO::FETCH_COLUMN);

$places = (new ImdbEpisodes())->of(array_fill_keys($series, true));
$rated = RatedSeasons::of($places, (new ImdbRatings())->withVotes($places));
$changed = (new EpisodeRatings($db))->replaceAll($rated);
echo count($rated) . ' of ' . count($series) . " series have episode ratings, $changed seasons changed\n";
