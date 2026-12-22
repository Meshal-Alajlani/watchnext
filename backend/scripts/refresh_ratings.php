<?php
// Brings the IMDb rating of every title up to date, from the file IMDb publishes each day. Takes seconds.
//     php scripts/refresh_ratings.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$db = Database::connect();
$ours = $db->query('SELECT id, imdb_rating FROM items')->fetchAll(PDO::FETCH_KEY_PAIR);
$ratings = (new ImdbRatings())->of($ours);
$changed = array_filter($ratings, static fn(float $rating, string $id): bool => (float) $ours[$id] !== $rating, ARRAY_FILTER_USE_BOTH);

$save = $db->prepare('UPDATE items SET imdb_rating = ? WHERE id = ?');
$db->beginTransaction();
foreach ($changed as $id => $rating) {
    $save->execute([$rating, $id]);
}
$db->commit();
echo count($ratings) . ' of ' . count($ours) . ' titles have a rating, ' . count($changed) . " changed\n";
