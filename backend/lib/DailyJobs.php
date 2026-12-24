<?php
declare(strict_types=1);

// Starts scripts/daily.php in the background with the first visit of the day. The visitor doesn't wait for it. So the
// site keeps itself up to date without a scheduled task on the host. Only on a Linux server that has the cache folder; on
// your own computer nothing starts by itself.
final class DailyJobs
{
    public const TRY_AGAIN_SOON = 75;          // a job ends with this exit code when what it needs is only out for a few hours

    private const FOLDER = __DIR__ . '/../cache';
    private const MARKER = self::FOLDER . '/daily-started';   // its time says when the last run started
    private const EVERY = 20 * 3600;           // a bit less than a day, so it doesn't move later every day
    private const SOON = 4 * 3600;             // the wait after a job asked for another try

    public static function startIfDue(): void
    {
        if (PHP_OS_FAMILY !== 'Linux' || !is_dir(self::FOLDER) || (is_file(self::MARKER) && time() - filemtime(self::MARKER) < self::EVERY)) {
            return;
        }
        touch(self::MARKER);
        // Nothing from the visitor is in this command. daily.php itself makes sure that only one runs at a time.
        exec('setsid nohup php ' . escapeshellarg(__DIR__ . '/../scripts/daily.php')
            . ' > ' . escapeshellarg(self::FOLDER . '/daily.log') . ' 2>&1 < /dev/null &');
    }

    /** Lets the first visit after a few hours start daily.php again, not the first one tomorrow. */
    public static function tryAgainSoon(): void
    {
        touch(self::MARKER, time() - self::EVERY + self::SOON);
    }
}
