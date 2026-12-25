<?php
declare(strict_types=1);

// Adapter for the OMDb API (https://www.omdbapi.com). Turns OMDb's answer into our field names.
// The API key stays on the server: the browser never talks to OMDb directly.
final class OmdbProvider implements CatalogProvider
{
    private const URL = 'https://www.omdbapi.com/';
    private const SHORTEST_EPISODE = 5;        // minutes
    private const CUT_FROM = 189;              // letters; it never cuts a story shorter than this

    public function __construct(private string $apiKey)
    {
    }

    public function details(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $this->requireKey();
        $found = [];
        $failed = false;
        foreach ($this->ask($ids) as $id => $data) {
            if (!is_array($data)) {
                $failed = true;                       // no answer or not JSON: try again another time
            } elseif (($data['Response'] ?? '') === 'True') {
                $found[$id] = $this->map($data);
            } elseif (self::meansNotFound((string) ($data['Error'] ?? ''))) {
                $found[$id] = null;                   // OMDb has no such movie
            } else {
                $failed = true;                       // "Request limit reached!", "Invalid API key!" ...
            }
        }
        if (!$found && $failed) {
            throw new CatalogUnavailable('OMDb is not answering (daily limit, key or network)');
        }
        return $this->withWholeStories($found);
    }

    public function search(string $query): array
    {
        $this->requireKey();
        $response = HttpClient::get(self::URL . '?' . http_build_query(['s' => $query, 'type' => 'movie', 'apikey' => $this->apiKey]));
        $data = self::decode($response['body']);
        if (!is_array($data)) {
            throw new CatalogUnavailable('OMDb is not answering');
        }
        if (($data['Response'] ?? '') !== 'True') {
            $error = (string) ($data['Error'] ?? '');
            if (self::meansNotFound($error) || stripos($error, 'too many results') !== false) {
                return [];
            }
            throw new CatalogUnavailable("OMDb: $error");
        }
        $results = [];
        foreach ($data['Search'] ?? [] as $r) {
            $results[] = [
                'id' => (string) ($r['imdbID'] ?? ''),
                'kind' => 'movie',
                'title' => (string) ($r['Title'] ?? ''),
                'year' => self::year($r['Year'] ?? null),
                'poster_url' => self::value($r['Poster'] ?? null),
            ];
        }
        return $results;
    }

    /**
     * Asks about all titles at the same time.
     * @param array<string, string> $options  extra settings for OMDb  @return array<string, ?array>  id => its answer, null when there was none
     */
    private function ask(array $ids, array $options = []): array
    {
        $urls = [];
        foreach ($ids as $id) {
            $urls[$id] = self::URL . '?' . http_build_query(['i' => $id, 'apikey' => $this->apiKey] + $options);
        }
        return array_map(static fn(array $response): ?array => self::decode($response['body']), HttpClient::getMany($urls));
    }

    // OMDb cuts the longer stories in the middle of a word: "a litigator in a la...". Such a story ends at its last whole
    // sentence instead. When it is one long sentence, its long version takes its place.
    private function withWholeStories(array $found): array
    {
        $cut = array_filter($found, static fn(?array $title): bool => self::isCut($title['plot'] ?? null));
        $whole = array_filter(array_map(static fn(array $title): ?string => ShortStory::wholeSentences($title['plot']), $cut));
        foreach ($whole + $this->longStories(array_keys(array_diff_key($cut, $whole))) as $id => $story) {
            $found[$id]['plot'] = $story;
        }
        return $found;
    }

    /** @return array<string, string>  id => story, for those that have one */
    private function longStories(array $ids): array
    {
        $answers = $ids ? $this->ask($ids, ['plot' => 'full']) : [];
        return array_filter(array_map(static fn(?array $data): ?string => self::value($data['Plot'] ?? null), $answers));
    }

    private static function isCut(?string $story): bool
    {
        return $story !== null && str_ends_with($story, '...') && mb_strlen($story) >= self::CUT_FROM;
    }

    private function map(array $d): array
    {
        return [
            'id' => (string) $d['imdbID'],
            'kind' => ($d['Type'] ?? '') === 'series' ? 'tv' : 'movie',
            'title' => (string) ($d['Title'] ?? ''),
            'year' => self::year($d['Year'] ?? null),
            'genres' => self::pipeList($d['Genre'] ?? null),
            'director' => self::pipeList($d['Director'] ?? null),
            'age_rating' => self::value($d['Rated'] ?? null),
            'poster_url' => self::value($d['Poster'] ?? null),
            'plot' => self::value($d['Plot'] ?? null),
            'runtime' => self::runtime($d),
            'imdb_rating' => is_numeric($d['imdbRating'] ?? null) ? (float) $d['imdbRating'] : null,
            'actors' => self::value($d['Actors'] ?? null),
            'raw' => json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ];
    }

    private function requireKey(): void
    {
        if ($this->apiKey === '') {
            throw new CatalogUnavailable('omdb_key is not set in backend/config.php');
        }
    }

    private static function meansNotFound(string $error): bool
    {
        return stripos($error, 'not found') !== false || stripos($error, 'incorrect imdb id') !== false;
    }

    // OMDb's answer as an array, or null when it is not JSON. Some of its texts hold HTML codes ("Jun&apos;ya Enoki").
    private static function decode(string $body): ?array
    {
        $data = json_decode($body, true);
        if (!is_array($data)) {
            return null;
        }
        array_walk_recursive($data, static function (mixed &$v): void {
            $v = is_string($v) ? html_entity_decode($v, ENT_QUOTES | ENT_HTML5, 'UTF-8') : $v;
        });
        return $data;
    }

    // OMDb writes "N/A" for missing values.
    private static function value(mixed $v): ?string
    {
        return ($v === null || $v === '' || $v === 'N/A') ? null : (string) $v;
    }

    // For many shows OMDb says that an episode lasts 1 or 2 minutes, which is wrong, or something like "31S min". Without an
    // answer the length we have from TVmaze stays.
    private static function runtime(array $d): ?string
    {
        $runtime = self::value($d['Runtime'] ?? null);
        if (!preg_match('/^\d+ min$/', (string) $runtime)) {
            return null;
        }
        return ($d['Type'] ?? '') === 'series' && (int) $runtime < self::SHORTEST_EPISODE ? null : $runtime;
    }

    // "Joel Coen, Ethan Coen" -> "Joel Coen|Ethan Coen" (the same format as the model's files)
    private static function pipeList(mixed $v): ?string
    {
        $v = self::value($v);
        return $v === null ? null : implode('|', array_map('trim', explode(',', $v)));
    }

    private static function year(mixed $v): ?int
    {
        return preg_match('/\d{4}/', (string) $v, $m) ? (int) $m[0] : null;
    }
}
