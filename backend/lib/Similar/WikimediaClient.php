<?php
declare(strict_types=1);

// Calls Wikipedia and Wikidata politely: one request at a time over one reused connection, and it waits
// as long as they ask when they say "too many requests".
final class WikimediaClient
{
    public const USER_AGENT = 'movie-similarity-builder/1.0';
    private const ATTEMPTS = 8;

    private CurlHandle $curl;

    public function __construct()
    {
        $this->curl = curl_init();
    }

    /** @param array<string, string> $form  sent as a POST form when given (for long queries) */
    public function json(string $url, array $form = []): array
    {
        for ($attempt = 1; ; $attempt++) {
            $wait = 0;
            curl_setopt_array($this->curl, [
                CURLOPT_URL => $url,
                CURLOPT_POST => $form !== [],
                CURLOPT_HTTPGET => $form === [],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CONNECTTIMEOUT => 10,
                CURLOPT_TIMEOUT => 75,                    // Wikidata itself gives up after 60
                CURLOPT_ENCODING => '',                   // accept gzip
                CURLOPT_USERAGENT => self::USER_AGENT,
                CURLOPT_HTTPHEADER => ['Accept: application/json'],
                CURLOPT_HEADERFUNCTION => static function ($_, string $header) use (&$wait): int {
                    if (stripos($header, 'retry-after:') === 0) {
                        $wait = (int) trim(substr($header, 12));
                    }
                    return strlen($header);
                },
            ]);
            if ($form) {
                curl_setopt($this->curl, CURLOPT_POSTFIELDS, http_build_query($form));
            }
            $body = curl_exec($this->curl);
            $status = (int) curl_getinfo($this->curl, CURLINFO_RESPONSE_CODE);
            $answer = $status === 200 && is_string($body) ? json_decode($body, true) : null;
            if (is_array($answer)) {
                return $answer;
            }
            if ($attempt === self::ATTEMPTS || ($status >= 400 && $status < 500 && $status !== 429)) {
                throw new RuntimeException(parse_url($url, PHP_URL_HOST) . " answered with status $status");
            }
            $pause = min(120, max($wait, 2 * $attempt));
            fwrite(STDERR, parse_url($url, PHP_URL_HOST) . " answered with status $status, trying again in $pause s\n");
            sleep($pause);
        }
    }
}
