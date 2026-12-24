<?php
// Everything that keeps the site up to date, in one place. The first visit of each day starts it (lib/DailyJobs.php);
// it can also be a scheduled task, or be run by hand:
//     php scripts/daily.php
// Each job has its own rhythm. One that fails is tried again the next day, and doesn't stop the others. When it only has
// to wait for something, like OMDb's daily limit, it is tried again after a few hours.

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {               // this file must never be run from a browser
    http_response_code(403);
    exit("Run this from the command line.\n");
}

require __DIR__ . '/../lib/bootstrap.php';

const JOBS = [                          // command => days between two runs
    'build_new_anime.php' => 7,         // new anime, and which TVmaze show each one is
    'build_tv.php' => 7,                // new TV shows, and what they go with
    'refresh_seasons.php' => 1,         // seasons and next episodes
    'refresh_ratings.php' => 1,         // IMDb ratings
    'refresh_episodes.php' => 1,        // IMDb ratings of single episodes
    'refresh_releases.php' => 7,        // release dates of the movies people wait for
    'borrow_posters.php' => 7,          // posters from Wikipedia, for titles that have none
    'prefetch_details.php --limit=900' => 1,   // everything else about a title; the rest of OMDb's 1,000 calls are for visitors
    'build_similar.php' => 30,          // new films
    'hide_titles.php' => 1,             // titles the site doesn't show; last, so it sees everything the others added
];

$folder = __DIR__ . '/../cache';
if (!is_dir($folder)) {
    mkdir($folder, 0700);
}
$lock = fopen("$folder/daily.lock", 'c');
if (!flock($lock, LOCK_EX | LOCK_NB)) {
    exit("Already running.\n");
}
$file = "$folder/daily.json";           // when each job last finished: {"job": Unix time}
$finished = is_file($file) ? json_decode(file_get_contents($file), true) : [];
$trySoon = false;
foreach (JOBS as $job => $days) {
    if (time() - ($finished[$job] ?? 0) < $days * 86400 - 6 * 3600) {
        continue;
    }
    echo date('Y-m-d H:i') . " $job\n";
    passthru(escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__DIR__ . '/' . strtok($job, ' ')) . strstr($job, ' '), $exit);
    if ($exit === 0) {
        $finished[$job] = time();
        file_put_contents($file, json_encode($finished));
    }
    $trySoon = $trySoon || $exit === DailyJobs::TRY_AGAIN_SOON;
    echo $exit === 0 ? "ok\n\n" : "failed, will try again next time\n\n";
}
if ($trySoon) {
    DailyJobs::tryAgainSoon();
}
