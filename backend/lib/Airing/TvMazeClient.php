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
    private const ATTEMPTS = 6;
    private const ASIAN = ['Japanese', 'Chinese', 'Korean'];

    /** Every show TVmaze knows, about 90,000, read page by page. @return Generator<array> */
    public function all(): Generator
    {
        for ($page = 0; ; $page += self::PAGES_AT_ONCE) {
            $urls = [];
            foreach (range($page, $page + self::PAGES_AT_ONCE - 1) as $number) {
                $urls[$number] = self::URL . "/shows?page=$number";
            }
            $answers = $this->askForAll($urls);
            foreach ($answers as $shows) {
                yield from $shows ?? [];
            }
            if (in_array(null, $answers, true)) {
                return;                        // "not found": the page after the last one
            }
        }
    }

    /**
     * A show that TVmaze can't send right now is left out, so one broken page never holds up the others.
     * @param list<int> $ids  @return Generator<int, ?array>  id => the show with its seasons and episodes, null when it was deleted
     */
    public function shows(array $ids): Generator
    {
        foreach (array_chunk($ids, self::AT_ONCE) as $i => $batch) {
            $started = microtime(true);
            $urls = [];
            foreach ($batch as $id) {
                $urls[$id] = self::URL . "/shows/$id?embed[]=seasons&embed[]=episodes";
            }
            $answers = $this->ask($urls);
            if (!$answers) {
                throw self::notAnswering($urls);
            }
            yield from $answers;
            if (count($batch) === self::AT_ONCE) {
                usleep((int) max(0, (self::SECONDS - (microtime(true) - $started)) * 1_000_000));
            }
        }
    }

    /** When each show was last changed on TVmaze. @return array<int, int>  id => Unix time */
    public function changes(): array
    {
        return $this->askForAll(['all' => self::URL . '/updates/shows'])['all'] ?? [];
    }

    /** What we use of one show from all(). @return array<string, mixed> */
    public static function summary(array $show): array
    {
        return [
            'id' => $show['id'],
            'imdb' => $show['externals']['imdb'] ?? null,
            'name' => $show['name'],
            'year' => $show['premiered'] ? (int) substr($show['premiered'], 0, 4) : null,
            'premiered' => $show['premiered'],
            'genres' => $show['genres'],
            'isAnime' => in_array('Anime', $show['genres'], true)
                || ($show['type'] === 'Animation' && in_array($show['language'], self::ASIAN, true)),
            'language' => $show['language'],
            'country' => $show['network']['country']['code'] ?? $show['webChannel']['country']['code'] ?? null,   // null: streamed everywhere
            'online' => $show['network'] === null,
            'channel' => $show['network']['name'] ?? $show['webChannel']['name'] ?? null,
            'fame' => max(1, (int) $show['weight']),
            'poster' => $show['image']['medium'] ?? null,
            'plot' => self::plainText($show['summary']),
            'minutes' => $show['averageRuntime'] ?: null,        // of one episode
            'runtime' => $show['averageRuntime'] ? $show['averageRuntime'] . ' min' : null,
        ];
    }

    // TVmaze writes its summaries in HTML.
    private static function plainText(?string $html): ?string
    {
        $text = html_entity_decode(strip_tags(str_replace(['</p>', '<br'], [' </p>', ' <br'], (string) $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        return trim(preg_replace('/\s+/u', ' ', $text)) ?: null;
    }

    /** Like ask(), for when a missing page would be an error: its shows would seem to be gone. */
    private function askForAll(array $urls): array
    {
        $answers = $this->ask($urls);
        $missing = array_diff_key($urls, $answers);
        return $missing ? throw self::notAnswering($missing) : $answers;
    }

    private static function notAnswering(array $urls): RuntimeException
    {
        return new RuntimeException('TVmaze is not answering: ' . reset($urls));
    }

    /**
     * Pages that fail are asked for again a few times.
     * @param array<int|string, string> $urls
     * @return array<int|string, ?array>  same keys, without the pages that kept failing; null = TVmaze has no such page
     */
    private function ask(array $urls): array
    {
        $answers = [];
        for ($attempt = 1; $urls && $attempt <= self::ATTEMPTS; $attempt++) {
            if ($attempt > 1) {
                sleep(self::SECONDS);          // too many calls, or a short problem on their side
            }
            foreach (HttpClient::getMany($urls) as $key => $response) {
                $data = $response['status'] === 200 ? json_decode($response['body'], true) : null;
                if (is_array($data) || $response['status'] === 404) {
                    $answers[$key] = $data;
                    unset($urls[$key]);
                }
            }
        }
        ksort($answers);
        return $answers;
    }
}
