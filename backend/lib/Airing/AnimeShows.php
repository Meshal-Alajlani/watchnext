<?php
declare(strict_types=1);

// Finds the TVmaze show of each anime series we have, and the anime we don't have yet.
final class AnimeShows
{
    private const ASIAN = ['Japanese', 'Chinese', 'Korean'];

    /** @var array<int, array>  every anime on TVmaze, by TVmaze id */
    private array $anime = [];
    /** @var array<string, int>  IMDb id => TVmaze id, for every show, because TVmaze may not call it an anime */
    private array $byImdb = [];
    /** @var array<int, array> */
    private array $shows = [];

    /** @param array<string, true> $ourIds  IMDb ids of our series, as keys */
    public function __construct(TvMazeClient $tvmaze, array $ourIds)
    {
        foreach ($tvmaze->all() as $show) {
            $imdb = $show['externals']['imdb'] ?? null;
            $isAnime = in_array('Anime', $show['genres'], true)
                || ($show['type'] === 'Animation' && in_array($show['language'], self::ASIAN, true));
            if (!$isAnime && !isset($ourIds[$imdb])) {
                continue;
            }
            $this->shows[$show['id']] = [
                'id' => $show['id'],
                'imdb' => $imdb,
                'name' => $show['name'],
                'year' => $show['premiered'] ? (int) substr($show['premiered'], 0, 4) : null,
                'premiered' => $show['premiered'],
                'genres' => $show['genres'],
                'online' => $show['network'] === null,
                'fame' => max(1, (int) $show['weight']),
                'poster' => $show['image']['medium'] ?? null,
                'plot' => self::plainText($show['summary']),
                'runtime' => $show['averageRuntime'] ? $show['averageRuntime'] . ' min' : null,
            ];
            if ($imdb) {
                $this->byImdb[$imdb] = $show['id'];
            }
            if ($isAnime) {
                $this->anime[$show['id']] = $this->shows[$show['id']];
            }
        }
    }

    /**
     * @param array<string, array{names: list<?string>, year: ?int}> $series  our series by IMDb id, best known first
     * @return array<string, array>  IMDb id => its TVmaze show. One show never belongs to two series.
     */
    public function match(array $series): array
    {
        $found = array_map(fn(int $id): array => $this->shows[$id], array_intersect_key($this->byImdb, $series));
        $taken = array_fill_keys(array_column($found, 'id'), true);
        $byName = [];
        foreach ($this->anime as $show) {
            $byName[self::simple($show['name'])][] = $show;
        }
        // TVmaze has no IMDb id for some shows. Then the name and the year must both fit.
        foreach (array_diff_key($series, $found) as $id => $ours) {
            foreach (array_unique(array_filter(array_map(self::simple(...), $ours['names']))) as $name) {
                foreach ($byName[$name] ?? [] as $show) {
                    if (!isset($taken[$show['id']]) && $show['year'] && $ours['year'] && abs($show['year'] - $ours['year']) <= 1) {
                        $found[$id] = $show;
                        $taken[$show['id']] = true;
                        continue 3;
                    }
                }
            }
        }
        return $found;
    }

    /** Anime that started in this period. @return array<string, array>  by IMDb id */
    public function startedBetween(string $from, string $to): array
    {
        $new = [];
        foreach ($this->anime as $show) {
            if ($show['imdb'] && CachedCatalog::isValidId($show['imdb']) && !in_array('Adult', $show['genres'], true)
                && $show['premiered'] >= $from && $show['premiered'] <= $to) {
                $new[$show['imdb']] = $show;
            }
        }
        return $new;
    }

    // TVmaze writes its summaries in HTML.
    private static function plainText(?string $html): ?string
    {
        $text = html_entity_decode(strip_tags(str_replace(['</p>', '<br'], [' </p>', ' <br'], (string) $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        return trim(preg_replace('/\s+/u', ' ', $text)) ?: null;
    }

    // "SPY×FAMILY" and "Spy x Family" are the same name.
    private static function simple(?string $name): string
    {
        $latin = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', str_replace('×', 'x', (string) $name));
        return preg_replace('/[^a-z0-9]+/', '', strtolower((string) $latin));
    }
}
