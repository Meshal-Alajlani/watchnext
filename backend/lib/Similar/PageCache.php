<?php
declare(strict_types=1);

// What we know about each Wikipedia page, kept in one file, so a page is only asked for again when it is due:
// Wikipedia limits how much one program may ask.
final class PageCache
{
    private const SAVE_EVERY = 10;             // batches

    public function __construct(private string $path)
    {
    }

    /** @return array<string, mixed>  page title => what we know about it */
    public function read(): array
    {
        return is_file($this->path) ? json_decode(file_get_contents($this->path), true, 512, JSON_THROW_ON_ERROR) : [];
    }

    /**
     * Downloads the pages that aren't in the file yet, and again the ones in $changing.
     * @param list<string> $pages
     * @param list<string> $changing  pages of new titles, which are still being written
     * @param callable(list<string>): array<string, mixed> $download  gets one batch of page titles
     * @param callable(int, int): mixed $progress                     gets how many are done, and how many there are
     */
    public function refresh(array $pages, array $changing, callable $download, callable $progress): void
    {
        $known = $this->read();
        $missing = array_values(array_unique([...array_diff($pages, array_map('strval', array_keys($known))), ...$changing]));
        $batches = array_chunk($missing, WikipediaPages::BATCH);
        foreach ($batches as $done => $batch) {
            $known = $download($batch) + $known;
            if (($done + 1) % self::SAVE_EVERY === 0 || $done === array_key_last($batches)) {
                $this->write($known);          // so a stopped run continues where it was
            }
            $progress(min(count($missing), ($done + 1) * WikipediaPages::BATCH), count($missing));
        }
    }

    private function write(array $data): void
    {
        file_put_contents("$this->path.tmp", json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        rename("$this->path.tmp", $this->path);   // never leaves a half-written file
    }
}
