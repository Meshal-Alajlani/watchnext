<?php
declare(strict_types=1);

// The categories at the bottom of each title's Wikipedia page.
final class WikipediaCategories
{
    private const QUESTION = ['prop' => 'categories', 'clshow' => '!hidden', 'cllimit' => 'max'];

    private WikipediaPages $wikipedia;
    private PageCache $cache;                  // {"page title": ["category", ...]}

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

    /** @param list<string> $pages  @return array<string, list<string>> */
    public function of(array $pages): array
    {
        return array_intersect_key($this->cache->read(), array_flip($pages));
    }

    /** @return array<string, list<string>> */
    private function download(array $pages): array
    {
        $found = array_fill_keys($pages, []);
        foreach ($this->wikipedia->ask($pages, self::QUESTION) as $name => $page) {
            foreach ($page['categories'] ?? [] as $category) {
                $found[$name][] = substr($category['title'], strlen('Category:'));
            }
        }
        return $found;
    }
}
