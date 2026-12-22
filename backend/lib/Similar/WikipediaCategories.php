<?php
declare(strict_types=1);

// The categories at the bottom of each film's Wikipedia page. Kept in a file, so a page is only asked
// for again when it is due: Wikipedia limits how much one program may ask.
final class WikipediaCategories
{
    private const API = 'https://en.wikipedia.org/w/api.php';
    private const BATCH = 50;                  // the most pages Wikipedia allows in one request

    /** @param string $file  the cache: {"page title": ["category", ...]} */
    public function __construct(private WikimediaClient $wikimedia, private string $file)
    {
    }

    /**
     * Downloads the pages that aren't in the cache yet, and again the ones in $changing.
     * @param list<string> $pages
     * @param list<string> $changing  pages of new films, which are still being written
     */
    public function refresh(array $pages, array $changing, callable $progress): void
    {
        $cache = $this->read();
        $missing = array_values(array_unique([...array_diff($pages, array_map('strval', array_keys($cache))), ...$changing]));
        foreach (array_chunk($missing, self::BATCH) as $done => $batch) {
            $cache = $this->download($batch) + $cache;
            $this->write($cache);              // after every batch, so a stopped run continues where it was
            $progress(min(count($missing), ($done + 1) * self::BATCH), count($missing));
        }
    }

    /** @param list<string> $pages  @return array<string, list<string>> */
    public function of(array $pages): array
    {
        return array_intersect_key($this->read(), array_flip($pages));
    }

    private function download(array $pages): array
    {
        $found = array_fill_keys($pages, []);
        $ask = [
            'action' => 'query', 'prop' => 'categories', 'clshow' => '!hidden', 'cllimit' => 'max', 'redirects' => '1',
            'format' => 'json', 'formatversion' => '2', 'titles' => implode('|', $pages),
        ];
        $continue = [];
        do {
            $answer = $this->wikimedia->json(self::API . '?' . http_build_query($ask + $continue));
            // A page may have been renamed since Wikidata saw it: keep the name we asked for.
            $asked = [];
            foreach ([...$answer['query']['normalized'] ?? [], ...$answer['query']['redirects'] ?? []] as $change) {
                $asked[$change['to']] = $asked[$change['from']] ?? $change['from'];
            }
            foreach ($answer['query']['pages'] ?? [] as $page) {
                foreach ($page['categories'] ?? [] as $category) {
                    $found[$asked[$page['title']] ?? $page['title']][] = substr($category['title'], strlen('Category:'));
                }
            }
            $continue = $answer['continue'] ?? null;
        } while ($continue);
        return $found;
    }

    private function read(): array
    {
        return is_file($this->file) ? json_decode(file_get_contents($this->file), true, 512, JSON_THROW_ON_ERROR) : [];
    }

    private function write(array $cache): void
    {
        file_put_contents("$this->file.tmp", json_encode($cache, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        rename("$this->file.tmp", $this->file);   // never leaves a half-written cache
    }
}
