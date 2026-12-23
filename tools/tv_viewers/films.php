<?php
// Writes films.csv for run.py: every film the site recommends as a movie. It only reads the database.
//     php tools/tv_viewers/films.php [backend folder] > films.csv

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require ($argv[1] ?? __DIR__ . '/../../backend') . '/lib/bootstrap.php';

$films = Database::connect()->query(
    "SELECT i.id, i.title, i.year,
            COALESCE(i.director, REPLACE(JSON_VALUE(i.omdb_json, '$.Director'), ', ', '|')) AS director,
            REPLACE(COALESCE(i.actors, ''), ', ', '|') AS actors
     FROM items i
     WHERE i.in_model = 1 OR EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method = 'new_films')
     ORDER BY i.popularity DESC, i.id"
);
$out = fopen('php://stdout', 'w');
fputcsv($out, ['id', 'title', 'year', 'director', 'actors'], escape: '');
foreach ($films as $film) {
    fputcsv($out, $film, escape: '');
}
