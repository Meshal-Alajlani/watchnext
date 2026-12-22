<?php
declare(strict_types=1);

// TVmaze: a free TV database that is updated every day and needs no key. It allows 20 calls per 10 seconds,
// and asks for a link on the site (it's in the footer).
final class TvMazeClient
{
    private const URL = 'https://api.tvmaze.com';
    private const AT_ONCE = 20;
    private const SECONDS = 10;
    private const PAGES_AT_ONCE = 5;

    /** Every show TVmaze knows, about 90,000, read page by page. @return Generator<array> */
    public function all(): Generator
    {
        for ($page = 0; ; $page += self::PAGES_AT_ONCE) {
            $urls = [];
            foreach (range($page, $page + self::PAGES_AT_ONCE - 1) as $number) {
                $urls[$number] = self::URL . "/shows?page=$number";
            }
            $answers = $this->ask($urls);
            foreach ($answers as $shows) {
                yield from $shows ?? [];
            }
            if (in_array(null, $answers, true)) {
                return;                        // "not found": the page after the last one
            }
        }
    }

    /** @param list<int> $ids  @return Generator<int, ?array>  id => the show with its seasons and episodes, null when it was deleted */
    public function shows(array $ids): Generator
    {
        foreach (array_chunk($ids, self::AT_ONCE) as $i => $batch) {
            $started = microtime(true);
            $urls = [];
            foreach ($batch as $id) {
                $urls[$id] = self::URL . "/shows/$id?embed[]=seasons&embed[]=episodes";
            }
            yield from $this->ask($urls);
            if (count($batch) === self::AT_ONCE) {
                usleep((int) max(0, (self::SECONDS - (microtime(true) - $started)) * 1_000_000));
            }
        }
    }

    /** When each show was last changed on TVmaze. @return array<int, int>  id => Unix time */
    public function changes(): array
    {
        return $this->ask(['all' => self::URL . '/updates/shows'])['all'] ?? [];
    }

    /** @param array<int|string, string> $urls  @return array<int|string, ?array>  same keys; null = TVmaze has no such page */
    private function ask(array $urls): array
    {
        $answers = [];
        for ($attempt = 1; $urls; $attempt++) {
            foreach (HttpClient::getMany($urls) as $key => $response) {
                $data = $response['status'] === 200 ? json_decode($response['body'], true) : null;
                if (is_array($data) || $response['status'] === 404) {
                    $answers[$key] = $data;
                    unset($urls[$key]);
                }
            }
            if ($urls && $attempt === 6) {
                throw new RuntimeException('TVmaze is not answering: ' . reset($urls));
            }
            if ($urls) {
                sleep(self::SECONDS);          // too many calls, or a short problem on their side
            }
        }
        ksort($answers);
        return $answers;
    }
}
