<?php
declare(strict_types=1);

// The anime films of the last years, from Wikipedia's yearly lists ("2026 anime films"). TVmaze only has series.
final class AnimeFilms
{
    private const LISTS = 'https://en.wikipedia.org/w/api.php?';
    private const FACTS = 'https://query.wikidata.org/sparql';

    // Wikidata writes these characters in page links as they are.
    private const PLAIN = ['%21' => '!', '%24' => '$', '%28' => '(', '%29' => ')', '%2A' => '*', '%2C' => ',', '%2F' => '/', '%3A' => ':', '%3B' => ';', '%40' => '@'];

    public function __construct(private WikimediaClient $wikimedia)
    {
    }

    /** @return array<string, array{page: string, year: int}>  released films, by IMDb id */
    public function since(int $year): array
    {
        $pages = [];
        for ($y = $year; $y <= (int) date('Y'); $y++) {
            $answer = $this->wikimedia->json(self::LISTS . http_build_query([
                'action' => 'query', 'list' => 'categorymembers', 'cmtitle' => "Category:$y anime films",
                'cmnamespace' => 0, 'cmlimit' => 500, 'format' => 'json', 'formatversion' => 2,
            ]));
            foreach ($answer['query']['categorymembers'] ?? [] as $page) {
                $pages[$page['title']] = $y;
            }
        }
        $films = [];
        foreach ($pages ? array_chunk(array_keys($pages), 200) : [] as $batch) {
            $links = array_map(static fn(string $page): string =>
                '<https://en.wikipedia.org/wiki/' . strtr(rawurlencode(str_replace(' ', '_', $page)), self::PLAIN) . '>', $batch);
            // Only pages about one film: a series with a film also stands in the list, under the series' page.
            $answer = $this->wikimedia->json(self::FACTS, ['format' => 'json', 'query' => 'SELECT ?imdb ?name (MIN(?date) AS ?released) WHERE {
                VALUES ?page { ' . implode(' ', $links) . ' }
                ?page schema:about ?film ; schema:name ?name . ?film wdt:P345 ?imdb ; wdt:P31/wdt:P279* wd:Q11424 .
                OPTIONAL { ?film wdt:P577 ?date }
            } GROUP BY ?imdb ?name']);
            foreach ($answer['results']['bindings'] as $row) {
                $released = substr($row['released']['value'] ?? '9999', 0, 10);
                if (CachedCatalog::isValidId($row['imdb']['value']) && $released <= date('Y-m-d') && isset($pages[$row['name']['value']])) {
                    $films[$row['imdb']['value']] = ['page' => $row['name']['value'], 'year' => (int) substr($released, 0, 4)];
                }
            }
        }
        return $films;
    }
}
