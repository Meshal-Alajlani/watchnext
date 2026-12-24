<?php
// Fills the OMDb cache ahead of time, so pages load fast, spend no API calls and show IMDb's short stories: first what
// is on people's pages now, then what they will see soon (titles close to many of their likes), then this year's titles,
// then the most popular movies, shows and anime, taking turns. The weak shows and anime come last, because the site
// doesn't suggest them.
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

const MOST_PEOPLE = 50;                 // whose pages are filled ahead of time, so many made-up accounts can't keep this busy

$onPages = $only === 'all' ? onPeoplesPages($db, $catalog, $config) : [];
$ids = array_slice(array_unique([...waitingAmong($db, $onPages), ...waitingLine($db, $only, $limit)]), 0, $limit);
echo count($ids) . " titles to fetch\n";

$done = 0;
foreach (array_chunk($ids, 20) as $batch) {
    $rows = $catalog->details($batch);
    $done += count(array_filter($rows, fn(array $r) => $r['details_fetched_at'] !== null));
    echo "\r  cached $done of " . count($ids);
    if ($catalog->providerUnavailable) {
        echo "\nOMDb stopped answering (probably the daily limit). Run again in a few hours.\n";
        break;
    }
}
$left = (int) $db->query('SELECT COUNT(*) FROM items i WHERE i.details_fetched_at IS NULL AND ' . HiddenTitles::SHOWN)->fetchColumn();
echo "\nTitles still without details: $left" . ($left === 0 ? " - everything is cached.\n" : "\n");
exit($catalog->providerUnavailable ? DailyJobs::TRY_AGAIN_SOON : 0);

/** Everything on people's movie, TV and anime pages, on their watchlists and in "Continue watching". @return list<string> ids */
function onPeoplesPages(PDO $db, CachedCatalog $catalog, array $config): array
{
    $sections = new Sections($db, $config['similar_methods'] ?? ['ease'], (float) ($config['recent_decay'] ?? 0.9));
    $feed = new HomeFeed($db, $catalog);
    $ids = $db->query('SELECT item_id FROM watchlist UNION SELECT item_id FROM season_progress')->fetchAll(PDO::FETCH_COLUMN);
    foreach (peopleWhoRate($db) as $user) {
        foreach ($sections->all() as $section) {
            foreach ($feed->build($user, $section)['rows'] as $row) {
                array_push($ids, ...array_column(array_column($row['items'], 'item'), 'id'));
            }
        }
    }
    return array_values(array_unique($ids));
}

/** The ones who rated something, last active first. The others see the popular titles, which are fetched anyway. @return list<array> users */
function peopleWhoRate(PDO $db): array
{
    return $db->query(
        'SELECT u.* FROM users u JOIN (SELECT user_id, MAX(rated_at) AS last_rated FROM ratings GROUP BY user_id) r ON r.user_id = u.id
         ORDER BY r.last_rated DESC LIMIT ' . MOST_PEOPLE
    )->fetchAll();
}

/** Those of these titles that OMDb wasn't asked about yet. @return list<string> ids */
function waitingAmong(PDO $db, array $ids): array
{
    if (!$ids) {
        return [];
    }
    $waiting = $db->prepare('SELECT id FROM items WHERE details_fetched_at IS NULL AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
    $waiting->execute($ids);
    return $waiting->fetchAll(PDO::FETCH_COLUMN);
}

/** The other titles that OMDb wasn't asked about yet, most useful first. @return list<string> ids */
function waitingLine(PDO $db, string $only, int $limit): array
{
    $stmt = $db->prepare(
        "SELECT waiting.id FROM (
             SELECT i.id, i.year, " . WeakTitles::GOOD_ENOUGH . " AS good, CASE WHEN a.item_id IS NOT NULL THEN 'anime' WHEN s.item_id IS NOT NULL THEN 'tv' ELSE 'movies' END AS section,
                    COALESCE(a.popularity, s.popularity, i.popularity) AS popularity, COALESCE(close_to.likes, 0) AS close_to_likes
             FROM items i LEFT JOIN anime a ON a.item_id = i.id LEFT JOIN shows s ON s.item_id = i.id
             LEFT JOIN (SELECT n.neighbor_id, COUNT(*) AS likes FROM ratings r JOIN item_neighbors n ON n.item_id = r.item_id
                        WHERE r.liked = 1 GROUP BY n.neighbor_id) close_to ON close_to.neighbor_id = i.id
             WHERE i.details_fetched_at IS NULL AND " . HiddenTitles::SHOWN . "
         ) waiting
         WHERE section = ? OR ? = 'all'
         ORDER BY (good OR section = 'movies') DESC, close_to_likes DESC, year = YEAR(CURDATE()) DESC,
                  ROW_NUMBER() OVER (PARTITION BY section ORDER BY popularity DESC, year DESC), section
         LIMIT $limit"
    );
    $stmt->execute([$only, $only]);
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}
