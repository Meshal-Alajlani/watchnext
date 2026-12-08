<?php
// Saves poster check results read as JSON lines {"id", "url", "safe", "flags"} from stdin.
// Only saves when the poster is still the one that was checked.
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Run this from the command line.\n");
}
require __DIR__ . '/../lib/bootstrap.php';

$update = Database::connect()->prepare('UPDATE items SET classroom_safe = ?, classroom_flags = ? WHERE id = ? AND poster_url = ?');
$passed = $blocked = 0;
while (($line = fgets(STDIN)) !== false) {
    $result = json_decode($line, true);
    if (!is_array($result) || !isset($result['id'], $result['url'], $result['safe'])) {
        continue;
    }
    $update->execute([$result['safe'] ? 1 : 0, ($result['flags'] ?? '') ?: null, $result['id'], $result['url']]);
    $result['safe'] ? $passed++ : $blocked++;
    if (($passed + $blocked) % 50 === 0) {
        echo date('H:i:s'), "  checked ", $passed + $blocked, " (passed $passed, blocked $blocked)\n";
    }
}
echo "Done: passed $passed, blocked $blocked\n";
