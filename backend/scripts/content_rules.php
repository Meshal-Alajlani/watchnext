<?php
// Classroom rules beyond the poster image (run after the poster check; safe to run again):
// hide Romance movies, whose posters often show couples kissing, and plots with suggestive words.
//     php scripts/content_rules.php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

const SUGGESTIVE_PLOT = 'affair|seduc|lover|sexual|sex |sexy|prostitut|stripper|strip club|erotic|mistress|adulter|nude|naked|brothel|one-night stand|infidelity|cheating on';

$db = Database::connect();

$romance = $db->exec(
    "UPDATE items SET classroom_safe = 0, classroom_flags = 'Romance genre'
     WHERE classroom_safe = 1 AND (genres LIKE '%Romance%' OR JSON_VALUE(omdb_json, '$.Genre') LIKE '%Romance%')"
);

$plot = $db->prepare("UPDATE items SET classroom_safe = 0, classroom_flags = 'suggestive plot' WHERE classroom_safe = 1 AND LOWER(plot) REGEXP ?");
$plot->execute([SUGGESTIVE_PLOT]);

echo "Hidden: $romance Romance movies, {$plot->rowCount()} with suggestive plots\n";
