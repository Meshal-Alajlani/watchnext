<?php
declare(strict_types=1);

// Wikipedia's public monthly count of clicks between pages ("clickstream"). One month is about 440 MB
// compressed, so it is read while it downloads and never stored. Only the clicks between two films are
// kept, in one small file per month.
final class WikipediaClicks
{
    private const URL = 'https://dumps.wikimedia.org/other/clickstream/%1$s/clickstream-enwiki-%1$s.tsv.gz';
    private const MONTHS = 6;                  // how many saved months are added up

    public function __construct(private string $folder)
    {
    }

    /** Reads one month ("2026-11"), unless it is already saved. @param array<string, mixed> $pages  film pages, as keys */
    public function refresh(string $month, array $pages): bool
    {
        $file = "$this->folder/clicks-$month.tsv";
        if (is_file($file)) {
            return true;
        }
        $url = sprintf(self::URL, $month);
        if (!$this->exists($url)) {
            return false;                      // this month isn't published yet
        }
        // curl, gzip and grep each use their own processor core, and "pipefail" reports a broken download.
        $command = 'set -o pipefail; curl -sSf --retry 3 -A ' . escapeshellarg(WikimediaClient::USER_AGENT) . ' '
            . escapeshellarg($url) . " | gzip -dc | LC_ALL=C grep -F $'\\tlink\\t'";
        $lines = popen('bash -c ' . escapeshellarg($command), 'r');
        $out = fopen("$file.tmp", 'wb');
        while (($line = fgets($lines)) !== false) {
            // from <tab> to <tab> link <tab> count. Most lines aren't about films, and stop at the first check.
            $from = strstr($line, "\t", true);
            if (!isset($pages[$from])) {
                continue;
            }
            $to = strstr(substr($line, strlen($from) + 1), "\t", true);
            if (isset($pages[$to]) && $to !== $from) {
                fwrite($out, $line);
            }
        }
        fclose($out);
        if (pclose($lines) !== 0) {
            unlink("$file.tmp");
            throw new RuntimeException("The clicks of $month could not be downloaded completely");
        }
        rename("$file.tmp", $file);
        return true;
    }

    /**
     * All saved clicks between two of the given films, newest months only.
     * @param array<string, string> $idOf  page title => IMDb id
     * @return Generator<array{string, string, int}>  [from id, to id, clicks]
     */
    public function between(array $idOf): Generator
    {
        $files = glob("$this->folder/clicks-*.tsv");
        rsort($files);
        foreach (array_slice($files, 0, self::MONTHS) as $file) {
            foreach (new SplFileObject($file) as $line) {
                $part = explode("\t", rtrim((string) $line, "\n"));
                $from = $idOf[str_replace('_', ' ', $part[0])] ?? null;
                $to = $idOf[str_replace('_', ' ', $part[1] ?? '')] ?? null;
                if ($from !== null && $to !== null) {
                    yield [$from, $to, (int) $part[3]];
                }
            }
        }
    }

    private function exists(string $url): bool
    {
        $curl = curl_init($url);
        curl_setopt_array($curl, [CURLOPT_NOBODY => true, CURLOPT_TIMEOUT => 20, CURLOPT_USERAGENT => WikimediaClient::USER_AGENT]);
        curl_exec($curl);
        return curl_getinfo($curl, CURLINFO_RESPONSE_CODE) === 200;
    }
}
