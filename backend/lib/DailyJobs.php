<?php
declare(strict_types=1);

// Starts scripts/daily.php in the background with the first visit of the day. The visitor doesn't wait for it. So the
// site keeps itself up to date without a scheduled task on the host. Only on a Linux server that has the cache folder; on
// your own computer nothing starts by itself.
final class DailyJobs
{
    private const FOLDER = __DIR__ . '/../cache';
    private const EVERY = 20 * 3600;           // a bit less than a day, so it doesn't move later every day

    public static function startIfDue(): void
    {
        $marker = self::FOLDER . '/daily-started';
        if (PHP_OS_FAMILY !== 'Linux' || !is_dir(self::FOLDER) || (is_file($marker) && time() - filemtime($marker) < self::EVERY)) {
            return;
        }
        touch($marker);
        // Nothing from the visitor is in this command. daily.php itself makes sure that only one runs at a time.
        exec('setsid nohup php ' . escapeshellarg(__DIR__ . '/../scripts/daily.php')
            . ' > ' . escapeshellarg(self::FOLDER . '/daily.log') . ' 2>&1 < /dev/null &');
    }
}
