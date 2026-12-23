<?php
declare(strict_types=1);

// The TV shows worth having: on TVmaze, with enough votes on IMDb, and not an anime (those have their own section).
final class TvShows
{
    public const WELL_KNOWN = 3000;            // votes on IMDb. A new show joins as soon as it has this many.

    private const SKIP_TYPES = ['Talk Show', 'News', 'Award Show', 'Sports', 'Game Show', 'Panel Show', 'Variety'];
    // TVmaze's tag "Adult" is about sex in most shows, but about blood in these: The Boys.
    private const VIOLENT = ['Action', 'Animation'];
    private const FILM_LENGTH = 75;            // minutes: "one episode" this long is a TV film

    // TVmaze's names for the genres we use. Its show types say the rest.
    private const GENRES = ['Science-Fiction' => 'Sci-Fi'];
    private const TYPE_GENRES = ['Animation' => 'Animation', 'Documentary' => 'Documentary', 'Reality' => 'Reality'];

    public function __construct(private TvMazeClient $tvmaze, private ImdbRatings $imdb)
    {
    }

    /**
     * @param array<string, true> $anime       IMDb ids of our anime, as keys
     * @param array<string, array{year: ?int}> $films  the films we have, by IMDb id
     * @return array<string, array>  by IMDb id: TvMazeClient::summary() plus "votes"
     */
    public function all(array $anime, array $films): array
    {
        $shows = [];
        foreach ($this->tvmaze->all() as $raw) {
            $show = TvMazeClient::summary($raw);
            $id = $show['imdb'];
            if ($id && CachedCatalog::isValidId($id) && !isset($anime[$id]) && !$show['isAnime']
                && !in_array($raw['type'], self::SKIP_TYPES, true) && !self::isErotic($raw)
                && !self::isFilm($raw, $show['year'], $films[$id]['year'] ?? null)) {
                $shows[$id] = ['genres' => self::genres($raw)] + $show;
            }
        }
        $votes = $this->imdb->votes($shows, self::WELL_KNOWN);
        $known = array_intersect_key($shows, $votes);
        foreach ($known as $id => &$show) {
            $show['votes'] = $votes[$id];
        }
        return $known;
    }

    private static function isErotic(array $raw): bool
    {
        return in_array('Adult', $raw['genres'], true) && !array_intersect(self::VIOLENT, [$raw['type'], ...$raw['genres']]);
    }

    // TVmaze also lists films made for TV or streaming, and a few shows carry the IMDb id of a film by mistake.
    private static function isFilm(array $raw, ?int $year, ?int $filmYear): bool
    {
        $oneLongEpisode = $raw['premiered'] !== null && $raw['premiered'] === $raw['ended'] && $raw['averageRuntime'] >= self::FILM_LENGTH;
        return $oneLongEpisode || ($filmYear !== null && abs($filmYear - (int) $year) > 1);
    }

    /** @return list<string> */
    private static function genres(array $raw): array
    {
        $genres = array_map(static fn(string $genre): string => self::GENRES[$genre] ?? $genre, array_diff($raw['genres'], ['Adult']));
        return array_values(array_unique(array_filter([self::TYPE_GENRES[$raw['type']] ?? null, ...$genres])));
    }
}
