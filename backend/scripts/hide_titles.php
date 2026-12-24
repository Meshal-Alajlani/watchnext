<?php
// Decides which titles the site doesn't show. First what was decided by hand (lib/Hidden/hidden_titles.csv), then the
// rule (lib/Hidden/HiddenTopics.php) for all the others. A hidden title stays hidden until the file says "show".
//     php scripts/hide_titles.php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';
ini_set('memory_limit', '512M');

$db = Database::connect();
$hidden = new HiddenTitles($db);
$hidden->decide(decidedByHand(__DIR__ . '/../lib/Hidden/hidden_titles.csv'));
$hidden->hide(aboutHiddenTopics($db));
$hidden->hide(newTitlesAboutHiddenTopics($db, __DIR__ . '/../cache'));
echo count($hidden->ids()) . " titles are hidden\n";

/** @return array<string, bool>  id => hide it? */
function decidedByHand(string $file): array
{
    $decided = [];
    foreach (CsvFile::rows($file, ['id', 'decision']) as $row) {
        $decided[$row['id']] = match ($row['decision']) {
            'hide' => true,
            'show' => false,
        };
    }
    return $decided;
}

/** Going by the title, the story and the genres, which we have for every title. @return list<string> ids */
function aboutHiddenTopics(PDO $db): array
{
    $found = [];
    foreach ($db->query('SELECT i.id, i.title, i.plot, i.genres, a.genres AS anime_genres FROM items i LEFT JOIN anime a ON a.item_id = i.id') as $row) {
        if (HiddenTopics::inWords($row['title'], $row['plot']) || HiddenTopics::inGenres($row['genres']) || HiddenTopics::inGenres($row['anime_genres'])) {
            $found[] = $row['id'];
        }
    }
    return $found;
}

/**
 * New titles often have a short story that says little, so the categories of their Wikipedia page count too, as far as
 * the scripts that add titles have read them. Older titles were checked when they came.
 * @return list<string> ids
 */
function newTitlesAboutHiddenTopics(PDO $db, string $cache): array
{
    $ids = $db->query("SELECT id FROM items WHERE year >= YEAR(CURRENT_DATE) - 1 AND id LIKE 'tt%'")->fetchAll(PDO::FETCH_COLUMN);
    $wikimedia = new WikimediaClient();
    $pages = array_map(static fn(array $title): string => $title['page'], (new WikidataTitles($wikimedia))->describe($ids));
    $categories = [];
    foreach (['categories', 'tv_categories', 'anime_categories'] as $file) {
        $categories += (new WikipediaCategories($wikimedia, "$cache/$file.json"))->of(array_values($pages));
    }
    return array_keys(array_filter($pages, static fn(string $page): bool => HiddenTopics::inCategories($categories[$page] ?? [])));
}
