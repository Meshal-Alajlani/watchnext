<?php
// Brings the IMDb rating of every title up to date, and how many people voted, from the file IMDb publishes each day.
// Takes seconds.
//     php scripts/refresh_ratings.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$db = Database::connect();
$ours = $db->query('SELECT id, 1 FROM items')->fetchAll(PDO::FETCH_KEY_PAIR);
$ratings = iterator_to_array((new ImdbRatings())->withVotes($ours));

$save = $db->prepare('UPDATE items SET imdb_rating = ?, imdb_votes = ? WHERE id = ?');
$changed = 0;
$db->beginTransaction();
foreach ($ratings as $id => [$rating, $votes]) {
    $save->execute([$rating, $votes, $id]);
    $changed += $save->rowCount();
}
$db->commit();
echo count($ratings) . ' of ' . count($ours) . " titles have a rating, $changed changed\n";
