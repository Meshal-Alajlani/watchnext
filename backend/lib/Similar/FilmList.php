<?php
declare(strict_types=1);

// The films to compare: the ones in our database plus well-known released films from Wikidata.
final class FilmList
{
    private const API = 'https://query.wikidata.org/sparql';
    private const WIKIPEDIA = 'https://en.wikipedia.org/';
    private const KNOWN_IN = 12;               // a new film is added once Wikipedia has it in this many languages
    private const BATCH = 700;

    // Film, animated film, animated feature film, feature film, anime film, 3D film.
    private const TYPES = 'wd:Q11424 wd:Q202866 wd:Q29168811 wd:Q24869 wd:Q20650540 wd:Q229390';

    public function __construct(private PDO $db, private WikimediaClient $wikimedia)
    {
    }

    /**
     * @return array<string, array{page: string, year: ?int, fame: int}>  keyed by IMDb id. "page" is the
     *         Wikipedia page title, "fame" the number of languages that have a page.
     */
    public function load(int $newSince): array
    {
        $ours = array_fill_keys($this->db->query(
            // Films that only came with the anime import stay out: they have their own model and their own page.
            "SELECT i.id FROM items i LEFT JOIN anime a ON a.item_id = i.id
             WHERE i.kind = 'movie' AND (a.item_id IS NULL OR i.in_model = 1
                OR EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method = 'new_films'))"
        )->fetchAll(PDO::FETCH_COLUMN), true);
        $new = [];
        for ($year = $newSince; $year <= (int) date('Y'); $year++) {
            $new += array_fill_keys($this->releasedIn($year), true);
        }
        $new = array_diff_key($new, $ours);

        $today = date('Y-m-d');
        $films = [];
        foreach ($this->describe(array_keys($ours + $new)) as $id => $film) {
            // Of the new ones, skip old films that were only shown again, and films still to come.
            if (isset($new[$id]) && ($film['year'] < $newSince || $film['released'] > $today)) {
                continue;
            }
            unset($film['released']);
            $films[$id] = $film;
        }
        return $films;
    }

    /** Adds the films we didn't have yet. OMDb fills in the rest when somebody opens them. */
    public function saveNew(array $films): int
    {
        $added = 0;
        foreach (array_chunk($films, self::BATCH, true) as $batch) {
            $values = [];
            foreach ($batch as $id => $film) {
                // "Dune (2021 film)" -> "Dune"
                $title = preg_replace('/ \((\d{4} )?([\p{L}-]+ )*film\)$/u', '', $film['page']);
                array_push($values, $id, mb_substr($title, 0, 255), $film['year']);
            }
            $insert = $this->db->prepare(
                'INSERT IGNORE INTO items (id, title, year) VALUES ' . implode(',', array_fill(0, count($batch), '(?, ?, ?)'))
            );
            $insert->execute($values);
            $added += $insert->rowCount();
        }
        return $added;
    }

    /**
     * IMDb ids of the well-known films with a release date in this year.
     * The hints make Wikidata start from the dates. Left to itself it starts from all films, and times out.
     * @return list<string>
     */
    private function releasedIn(int $year): array
    {
        $rows = $this->ask('SELECT DISTINCT ?imdb WHERE {
            hint:Query hint:optimizer "None" .
            ?film wdt:P577 ?day . hint:Prior hint:rangeSafe true .
            FILTER(?day >= "' . $year . '-01-01T00:00:00Z"^^xsd:dateTime && ?day < "' . ($year + 1) . '-01-01T00:00:00Z"^^xsd:dateTime)
            ?film wikibase:sitelinks ?fame . FILTER(?fame >= ' . self::KNOWN_IN . ')
            VALUES ?type { ' . self::TYPES . ' } ?film wdt:P31 ?type ; wdt:P345 ?imdb .
        }');
        return array_values(array_filter(array_column($rows, 'imdb'), CachedCatalog::isValidId(...)));
    }

    /** @param list<string> $ids  @return array<string, array{page: string, year: ?int, fame: int, released: ?string}> */
    private function describe(array $ids): array
    {
        $films = [];
        foreach (array_chunk($ids, self::BATCH) as $batch) {
            $rows = $this->ask('SELECT ?imdb ?page (MAX(?fame) AS ?languages) (MIN(?date) AS ?released) WHERE {
                VALUES ?imdb { "' . implode('" "', $batch) . '" }
                ?film wdt:P345 ?imdb ; wikibase:sitelinks ?fame .
                ?page schema:about ?film ; schema:isPartOf <' . self::WIKIPEDIA . '> .
                OPTIONAL { ?film wdt:P577 ?date }
            } GROUP BY ?imdb ?page');
            foreach ($rows as $row) {
                if ((int) $row['languages'] <= ($films[$row['imdb']]['fame'] ?? -1)) {
                    continue;              // a re-release can share the film's IMDb id: the better known page wins
                }
                $released = preg_match('/^\d{4}-\d\d-\d\d/', $row['released'] ?? '', $match) ? $match[0] : null;
                $films[$row['imdb']] = [
                    'page' => str_replace('_', ' ', rawurldecode(substr($row['page'], strlen(self::WIKIPEDIA . 'wiki/')))),
                    'year' => $released === null ? null : (int) substr($released, 0, 4),
                    'fame' => (int) $row['languages'],
                    'released' => $released,
                ];
            }
        }
        return $films;
    }

    /** @return list<array<string, string>>  one [variable => value] per result row */
    private function ask(string $query): array
    {
        $answer = $this->wikimedia->json(self::API, ['query' => $query, 'format' => 'json']);
        return array_map(static fn(array $row): array => array_map(static fn(array $cell): string => $cell['value'], $row), $answer['results']['bindings']);
    }
}
