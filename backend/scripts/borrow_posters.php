<?php
// Gives titles without a poster the one from their Wikipedia page, the best known titles first.
//     php scripts/borrow_posters.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$db = Database::connect();
$db->exec('SET SESSION wait_timeout = 28800');   // keep the connection open during the downloads
$ids = $db->query(
    "SELECT i.id FROM items i LEFT JOIN anime a ON a.item_id = i.id
     WHERE i.poster_url IS NULL AND i.id LIKE 'tt%' ORDER BY a.item_id IS NULL, i.popularity DESC, i.id"
)->fetchAll(PDO::FETCH_COLUMN);
echo count($ids) . " titles without a poster\n";

$save = $db->prepare('UPDATE items SET poster_url = ? WHERE id = ? AND poster_url IS NULL');
$found = 0;
foreach ((new WikipediaPosters(new WikimediaClient()))->of($ids) as $id => $poster) {
    if (mb_strlen($poster) <= 500) {
        $save->execute([$poster, $id]);
        $found += $save->rowCount();
    }
}
echo "$found posters found\n";
