<?php
declare(strict_types=1);

// The words that Wikipedia's article about a film or show is written with.
final class WikipediaArticles
{
    private const QUESTION = ['prop' => 'revisions', 'rvprop' => 'content', 'rvslots' => 'main'];

    private WikipediaPages $wikipedia;
    private PageCache $cache;                  // {"page title": "killer12 agent7 ..."}, every word with how often it is there

    public function __construct(WikimediaClient $wikimedia, string $file)
    {
        $this->wikipedia = new WikipediaPages($wikimedia);
        $this->cache = new PageCache($file);
    }

    /** @see PageCache::refresh()  @param list<string> $pages  @param list<string> $changing */
    public function refresh(array $pages, array $changing, callable $progress): void
    {
        $this->cache->refresh($pages, $changing, $this->download(...), $progress);
    }

    /** @param array<string, string> $pages  title => page  @return Generator<string, array<string, int>>  title => [word => how often] */
    public function of(array $pages): Generator
    {
        $known = $this->cache->read();
        foreach ($pages as $id => $page) {
            preg_match_all('/([a-z]+)(\d+)/', $known[$page] ?? '', $found);
            yield $id => array_map('intval', array_combine($found[1], $found[2]));
        }
    }

    /** @return array<string, string> */
    private function download(array $pages): array
    {
        $words = array_fill_keys($pages, '');
        foreach ($this->wikipedia->ask($pages, self::QUESTION) as $name => $page) {
            $article = $page['revisions'][0]['slots']['main']['content'] ?? null;
            if ($article !== null) {
                $words[$name] = self::packed(ArticleText::words($article));
            }
        }
        return $words;
    }

    /** Short enough to keep thousands of articles in one file. */
    private static function packed(array $words): string
    {
        $counts = array_count_values($words);
        return implode(' ', array_map(static fn(string $word, int $times): string => $word . $times, array_keys($counts), $counts));
    }
}
