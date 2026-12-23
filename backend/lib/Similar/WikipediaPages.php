<?php
declare(strict_types=1);

// Asks Wikipedia about many pages at once.
final class WikipediaPages
{
    public const BATCH = 50;                   // the most pages Wikipedia allows in one request
    private const API = 'https://en.wikipedia.org/w/api.php';

    public function __construct(private WikimediaClient $wikimedia)
    {
    }

    /**
     * @param list<string> $pages  at most BATCH  @param array<string, string> $question  what to ask about them
     * @return Generator<string, array>  page title => a part of the answer. A long answer comes in several parts.
     */
    public function ask(array $pages, array $question): Generator
    {
        $question += ['action' => 'query', 'redirects' => '1', 'format' => 'json', 'formatversion' => '2', 'titles' => implode('|', $pages)];
        $continue = [];
        do {
            $answer = $this->wikimedia->json(self::API . '?' . http_build_query($question + $continue));
            // A page may have been renamed since Wikidata saw it: give it the name we asked for.
            $asked = [];
            foreach ([...$answer['query']['normalized'] ?? [], ...$answer['query']['redirects'] ?? []] as $change) {
                $asked[$change['to']] = $asked[$change['from']] ?? $change['from'];
            }
            foreach ($answer['query']['pages'] ?? [] as $page) {
                yield $asked[$page['title']] ?? $page['title'] => $page;
            }
            $continue = $answer['continue'] ?? null;
        } while ($continue);
    }
}
