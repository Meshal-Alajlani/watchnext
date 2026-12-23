<?php
declare(strict_types=1);

// Finds things about films and shows in Wikidata by their IMDb id: above all, which Wikipedia page is theirs.
final class WikidataTitles
{
    private const API = 'https://query.wikidata.org/sparql';
    private const WIKIPEDIA = 'https://en.wikipedia.org/';
    private const BATCH = 700;

    public function __construct(private WikimediaClient $wikimedia)
    {
    }

    /**
     * @param list<string> $ids  IMDb ids
     * @return array<string, array{page: string, year: ?int, fame: int, released: ?string}>  by IMDb id; titles without a
     *         page are left out. "fame" is the number of languages that have a page, "released" the first date.
     */
    public function describe(array $ids): array
    {
        $titles = [];
        foreach (array_chunk($ids, self::BATCH) as $batch) {
            $rows = $this->ask('SELECT ?imdb ?page (MAX(?fame) AS ?languages) (MIN(?date) AS ?released) WHERE {
                VALUES ?imdb { "' . implode('" "', $batch) . '" }
                ?film wdt:P345 ?imdb ; wikibase:sitelinks ?fame .
                ?page schema:about ?film ; schema:isPartOf <' . self::WIKIPEDIA . '> .
                OPTIONAL { ?film wdt:P577 ?date }
            } GROUP BY ?imdb ?page');
            foreach ($rows as $row) {
                if ((int) $row['languages'] <= ($titles[$row['imdb']]['fame'] ?? -1)) {
                    continue;              // a re-release can share the film's IMDb id: the better known page wins
                }
                $released = preg_match('/^\d{4}-\d\d-\d\d/', $row['released'] ?? '', $match) ? $match[0] : null;
                $titles[$row['imdb']] = [
                    'page' => str_replace('_', ' ', rawurldecode(substr($row['page'], strlen(self::WIKIPEDIA . 'wiki/')))),
                    'year' => $released === null ? null : (int) substr($released, 0, 4),
                    'fame' => (int) $row['languages'],
                    'released' => $released,
                ];
            }
        }
        return $titles;
    }

    /** Any other question, in Wikidata's language SPARQL. @return list<array<string, string>>  one [variable => value] per result row */
    public function ask(string $query): array
    {
        $answer = $this->wikimedia->json(self::API, ['query' => $query, 'format' => 'json']);
        return array_map(static fn(array $row): array => array_map(static fn(array $cell): string => $cell['value'], $row), $answer['results']['bindings']);
    }
}
