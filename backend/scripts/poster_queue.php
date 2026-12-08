<?php
// Prints the posters that still need checking, as JSON lines {"id", "url"}, most popular movies first.
//     php scripts/poster_queue.php --limit=500
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$limit = max(1, (int) (getopt('', ['limit:'])['limit'] ?? 5000));
$stmt = Database::connect()->prepare(
    'SELECT id, poster_url FROM items WHERE poster_url IS NOT NULL AND classroom_safe IS NULL
     ORDER BY in_model DESC, popularity DESC LIMIT ' . $limit
);
$stmt->execute();
foreach ($stmt as $row) {
    echo json_encode(['id' => $row['id'], 'url' => $row['poster_url']]), "\n";
}
