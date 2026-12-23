<?php
// Fills the OMDb cache ahead of time, so pages load fast and spend no API calls: first what people on the site
// will see soon (titles close to many of their likes), then this year's titles, then the most popular movies,
// shows and anime, taking turns.
// The free OMDb key allows 1,000 calls a day, so run it once a day until it says everything is cached:
//     C:\xampp\php\php.exe backend\scripts\prefetch_details.php --limit=800
// (800 leaves some calls for using the site the same day.) Add --only=anime or --only=tv to load one section only.

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$options = getopt('', ['limit:', 'only:']);
$limit = max(1, (int) ($options['limit'] ?? 800));
$only = $options['only'] ?? 'all';
$config = Database::config();
$db = Database::connect();
$catalog = new CachedCatalog($db, new OmdbProvider((string) ($config['omdb_key'] ?? '')), $limit);

$stmt = $db->prepare(
    "SELECT waiting.id FROM (
         SELECT i.id, i.year, CASE WHEN a.item_id IS NOT NULL THEN 'anime' WHEN s.item_id IS NOT NULL THEN 'tv' ELSE 'movies' END AS section,
                COALESCE(a.popularity, s.popularity, i.popularity) AS popularity, COALESCE(close_to.likes, 0) AS close_to_likes
         FROM items i LEFT JOIN anime a ON a.item_id = i.id LEFT JOIN shows s ON s.item_id = i.id
         LEFT JOIN (SELECT n.neighbor_id, COUNT(*) AS likes FROM ratings r JOIN item_neighbors n ON n.item_id = r.item_id
                    WHERE r.liked = 1 GROUP BY n.neighbor_id) close_to ON close_to.neighbor_id = i.id
         WHERE i.details_fetched_at IS NULL
     ) waiting
     WHERE section = ? OR ? = 'all'
     ORDER BY close_to_likes DESC, year = YEAR(CURDATE()) DESC,
              ROW_NUMBER() OVER (PARTITION BY section ORDER BY popularity DESC, year DESC), section
     LIMIT $limit"
);
$stmt->execute([$only, $only]);
$ids = $stmt->fetchAll(PDO::FETCH_COLUMN);
echo count($ids) . " titles to fetch\n";

$done = 0;
foreach (array_chunk($ids, 20) as $batch) {
    $rows = $catalog->details($batch);
    $done += count(array_filter($rows, fn(array $r) => $r['details_fetched_at'] !== null));
    echo "\r  cached $done of " . count($ids);
    if ($catalog->providerUnavailable) {
        echo "\nOMDb stopped answering (probably the daily limit). Run again tomorrow.\n";
        break;
    }
}
$left = (int) $db->query('SELECT COUNT(*) FROM items WHERE details_fetched_at IS NULL')->fetchColumn();
echo "\nTitles still without details: $left" . ($left === 0 ? " - everything is cached.\n" : "\n");
