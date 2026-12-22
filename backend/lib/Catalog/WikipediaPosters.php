<?php
declare(strict_types=1);

// The poster on a film's Wikipedia page, for films that have none yet. OMDb's bigger poster replaces it later.
final class WikipediaPosters
{
    private const FACTS = 'https://query.wikidata.org/sparql';
    private const PAGES = 'https://en.wikipedia.org/w/api.php?';
    private const TALLER = 1.2;                // a poster is at least this much taller than wide; a logo isn't
    private const WIDTH = 500;

    public function __construct(private WikimediaClient $wikimedia)
    {
    }

    /** @param list<string> $ids  IMDb ids  @return Generator<string, string>  id => address of the image */
    public function of(array $ids): Generator
    {
        foreach (array_chunk($ids, 400) as $batch) {
            $pages = $this->pagesOf($batch);   // page => id
            foreach (array_chunk(array_keys($pages), 50) as $titles) {
                $answer = $this->wikimedia->json(self::PAGES . http_build_query([
                    'action' => 'query', 'prop' => 'pageimages', 'piprop' => 'thumbnail', 'pithumbsize' => self::WIDTH,
                    'pilimit' => 50, 'pilicense' => 'any', 'titles' => implode('|', $titles), 'format' => 'json', 'formatversion' => 2,
                ]));
                foreach ($answer['query']['pages'] ?? [] as $page) {
                    if (isset($pages[$page['title']], $page['thumbnail']) && self::isPoster($page['thumbnail'])) {
                        yield $pages[$page['title']] => strtok($page['thumbnail']['source'], '?');
                    }
                }
            }
        }
    }

    /** @return array<string, string>  Wikipedia page => IMDb id */
    private function pagesOf(array $ids): array
    {
        $answer = $this->wikimedia->json(self::FACTS, ['format' => 'json', 'query' => 'SELECT ?imdb ?name WHERE {
            VALUES ?imdb { "' . implode('" "', $ids) . '" }
            ?film wdt:P345 ?imdb . ?page schema:about ?film ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?name .
        }']);
        return array_column(array_map(
            static fn(array $row): array => ['id' => $row['imdb']['value'], 'page' => $row['name']['value']],
            $answer['results']['bindings']
        ), 'id', 'page');
    }

    // Wikipedia keeps posters among its own files ("/en/"). An image from the shared collection is usually a photo.
    private static function isPoster(array $image): bool
    {
        return $image['height'] >= self::TALLER * $image['width']
            && !str_contains($image['source'], '.svg')
            && (str_contains($image['source'], '/wikipedia/en/') || preg_match('/poster|cover/i', $image['source']));
    }
}
