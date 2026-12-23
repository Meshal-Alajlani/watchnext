<?php
declare(strict_types=1);

// How alike two titles are, judged by the titles themselves and not by who watches them. So it works on a show's
// first day: what is written about both, what readers open together, their genres, years, language and country.
final class ShowLikeness
{
    // How much each says. Tuned on lists of what fans of 40 shows would expect, half of them kept apart as a check.
    private const ARTICLES = 10.0;             // the scores of articles are small numbers
    private const TOPICS = 1.0;
    private const CLICKS = 3.0;
    private const GENRES = 0.15;

    // How much less it counts when the shows are from other years, or in another language, or from another country.
    private const ANY_YEAR = 1.5;              // decades apart: 1.5 instead of 2.5
    private const YEARS = 8;
    private const OTHER_LANGUAGE = 0.5;
    private const OTHER_COUNTRY = 0.4;

    private const FAME = 0.15;                 // of two shows that are equally alike, the better known one goes first

    // Being one of a show's few close matches says more than being one of many: Mindhunter is far above the others for
    // Manhunt, so Manhunt also goes up for Mindhunter.
    private const BOTH_WAYS = 0.6;
    private const CLOSE = 5;                   // the match that tells how close a show's matches are

    private const KEEP = 300;                  // shows per show

    public function __construct(
        private CrossSimilaritySource $articles,
        private SimilaritySource $topics,
        private SimilaritySource $clicks,
        private GenreMatch $match,
    ) {
    }

    /**
     * @param array<string, array> $shows  from TvShows  @param array<string, array> $pages  Wikipedia pages, from WikidataTitles
     * @return Generator<string, array<string, float>>  every show => [the shows most like it => how alike], best first
     */
    public function all(array $shows, array $pages): Generator
    {
        $lists = $close = [];
        foreach ($this->pairs($shows, $pages) as $id => $alike) {
            $lists[$id] = ScoreList::best($alike, self::KEEP);
            $close[$id] = array_values($lists[$id])[self::CLOSE - 1] ?? 0.0;
        }
        $weights = ScoreList::weighted(self::fame($shows), self::rarity($close));
        foreach ($lists as $id => $alike) {
            yield $id => ScoreList::weighted($alike, $weights);
        }
    }

    /**
     * More than 1 for a show with few close matches, less than 1 for a show that is like many others.
     * @param array<string, float> $close  show => how alike its close matches are  @return array<string, float>
     */
    private static function rarity(array $close): array
    {
        $sorted = array_values($close);
        sort($sorted);
        $usual = $sorted[intdiv(count($sorted), 2)] ?: 1.0;
        return array_map(static fn(float $value): float => (max($value, $usual / 2) / $usual) ** -self::BOTH_WAYS, $close);
    }

    /** @return Generator<string, array<string, float>>  every show => how alike each other show is */
    private function pairs(array $shows, array $pages): Generator
    {
        $pages = array_intersect_key($pages, $shows);
        $sources = [
            [self::ARTICLES, $this->articles->links(self::texts($shows, $pages))],
            [self::TOPICS, $this->topics->links($pages)],
            [self::CLICKS, $this->clicks->links($pages)],
        ];
        $kinds = array_map(GenreMatch::key(...), $shows);
        $origins = array_map(static fn(array $show): string => "$show[year] $show[language] $show[country]", $shows);
        foreach ($shows as $id => $show) {
            // That is 35 million pairs. Many shows have the same genres, or the same year, language and country, so those
            // are compared once per show.
            $alike = $genre = $near = [];
            foreach ($shows as $other => $its) {
                $genre[$kinds[$other]] ??= self::GENRES * $this->match->genre($show, $its);
                $near[$origins[$other]] ??= $this->near($show, $its);
                $alike[$other] = $genre[$kinds[$other]] * $near[$origins[$other]];
            }
            foreach ($sources as [$weight, $links]) {
                foreach ($links[$id] ?? [] as $other => $value) {
                    $alike[$other] += $weight * $value * $near[$origins[$other]];
                }
            }
            unset($alike[$id]);
            yield $id => $alike;
        }
    }

    /** How near two shows are in time, language and country. */
    private function near(array $show, array $its): float
    {
        $otherCountry = $show['country'] && $its['country'] && $show['country'] !== $its['country'];
        return (self::ANY_YEAR + $this->match->era($show, $its, self::YEARS))
            * ($show['language'] === $its['language'] ? 1.0 : self::OTHER_LANGUAGE)
            * ($otherCountry ? self::OTHER_COUNTRY : 1.0);
    }

    /** @return array<string, float> */
    private static function fame(array $shows): array
    {
        return array_map(static fn(array $show): float => ($show['votes'] / 10_000) ** self::FAME, $shows);
    }

    /**
     * The shows that are about the same things as a film: The Social Network leads to Silicon Valley.
     * @param array<string, array> $pages  Wikipedia pages of films and shows
     * @return Generator<string, array<string, float>>  film => [show => how alike]
     */
    public function ofFilms(array $films, array $shows, array $pages): Generator
    {
        $fame = self::fame($shows);
        foreach ($this->articles->between(array_intersect_key($pages, $films), self::texts($shows, $pages)) as $film => $alike) {
            yield $film => ScoreList::weighted($alike, $fame);
        }
    }

    /** Where to read about each show. @return array<string, array{page: ?string, plot: ?string}> */
    private static function texts(array $shows, array $pages): array
    {
        $texts = [];
        foreach ($shows as $id => $show) {
            $texts[$id] = ['page' => $pages[$id]['page'] ?? null, 'plot' => $show['plot']];
        }
        return $texts;
    }

    /**
     * The shows that readers of a film's page went on to. Mostly spin-offs and remakes: The Batman leads to The Penguin.
     * @param array<string, array> $pages  Wikipedia pages of films and shows
     * @return array<string, array<string, float>>  film or show => [show => how much]
     */
    public function spinOffs(array $shows, array $pages): array
    {
        return array_map(static fn(array $list): array => array_intersect_key($list, $shows), $this->clicks->links($pages));
    }
}
