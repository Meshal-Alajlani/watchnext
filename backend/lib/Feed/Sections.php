<?php
declare(strict_types=1);

// Factory: puts each section of the site together from the shared parts. To add, remove or reorder a row,
// change its list here; nothing else needs to change.
final class Sections
{
    public const MOVIES = 'movies';
    public const TV = 'tv';
    public const ANIME = 'anime';
    public const TV_METHODS = ['tv_similar'];
    public const ANIME_METHODS = ['anime_ease', 'new_anime'];   // the model, and anime newer than the model
    public const STORY_METHODS = ['anime_series', 'new_anime_series'];

    private const MOVIE_GENRES = ['Action', 'Adventure', 'Animation', 'Children', 'Comedy', 'Crime', 'Documentary', 'Drama',
        'Fantasy', 'Film-Noir', 'Horror', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western'];
    private const TV_GENRES = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy', 'History',
        'Horror', 'Medical', 'Mystery', 'Reality', 'Romance', 'Sci-Fi', 'Supernatural', 'Thriller', 'War'];
    private const ANIME_GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance',
        'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Suspense'];

    // Which likes shape each section. A film can be in both, like Spirited Away. An anime the movie model has
    // never seen says nothing about movies, so it doesn't count there. Neither does a TV show.
    private const IS_ANIME = 'EXISTS (SELECT 1 FROM anime a WHERE a.item_id = i.id)';
    private const IS_SHOW = 'EXISTS (SELECT 1 FROM shows s WHERE s.item_id = i.id)';

    /** @var array<string, Section> */
    private array $built = [];
    public readonly WeakTitles $weak;

    /**
     * @param list<string> $movieMethods  the item_neighbors methods behind the movie picks
     * @param float $decay                how much less each older like counts
     */
    public function __construct(private PDO $db, public readonly array $movieMethods, private float $decay)
    {
        $this->weak = new WeakTitles($db);
    }

    public function get(string $key): Section
    {
        return $this->built[$key] ??= match ($key) {
            self::MOVIES => $this->movies(),
            self::TV => $this->tv(),
            self::ANIME => $this->anime(),
            default => throw new ApiError(400, 'Unknown section. Use movies, tv or anime'),
        };
    }

    /** @return list<Section> */
    public function all(): array
    {
        return array_map($this->get(...), [self::MOVIES, self::TV, self::ANIME]);
    }

    private function movies(): Section
    {
        $picks = $this->neighbors($this->movieMethods);
        $catalog = 'SELECT i.id, i.popularity, i.genres FROM items i WHERE i.in_model = 1 AND ' . HiddenTitles::SHOWN;
        $rules = [
            new PersonalRow('series', 'Continue the series', 'rule', $this->neighbors(['next_in_series']), minimum: 1, allLikes: true),
        ];
        if (in_array('new_films', $this->movieMethods, true)) {
            $rules[] = new PersonalRow('new', 'New releases for you', 'new',
                new NewReleaseRecommender($this->neighbors(['new_films']), $this->db));
        }
        array_push($rules,
            new PersonalRow('picked', 'Picked for you', 'model', $picks, needsFullTaste: true),
            new BecauseRows($picks),
            new DirectorRows($this->neighbors(['same_director'])),
            new PopularRow(new PopularityRecommender($this->db, $catalog), 'Popular with everyone', 'Popular right now'),
        );
        $methods = implode(',', array_map($this->db->quote(...), $this->movieMethods));
        return new Section(
            key: self::MOVIES,
            countsWhen: 'NOT ' . self::IS_ANIME . ' AND NOT ' . self::IS_SHOW . " OR EXISTS (SELECT 1 FROM item_neighbors n WHERE n.item_id = i.id AND n.method IN ($methods))",
            catalog: $catalog,
            genres: self::MOVIE_GENRES,
            picks: $picks,
            rules: $rules,
            display: ['picked', 'new', 'series', 'because', 'director', 'popular'],
        );
    }

    private function tv(): Section
    {
        $links = new NeighborLinks($this->db, self::TV_METHODS);
        $picks = $this->wellRated(new NeighborRecommender($links, $this->decay));
        $only = fn(string $condition): Recommender => new FilteredRecommender($picks, $this->db,
            'items i JOIN shows s ON s.item_id = i.id JOIN anime_airing t ON t.item_id = i.id', $condition);
        $catalog = self::wellRatedFrom('shows');
        return new Section(
            key: self::TV,
            countsWhen: self::IS_SHOW,
            helpsWhen: 'NOT ' . self::IS_ANIME,
            catalog: $catalog,
            genres: self::TV_GENRES,
            picks: $picks,
            rules: [
                new PersonalRow('seasons', 'New seasons of shows you like', 'season',
                    new NewSeasonRecommender(new SeasonGuide($this->db)), minimum: 1, allLikes: true, showBecause: false),
                new PersonalRow('new', 'New shows for you', 'new', new NewReleaseRecommender($picks, $this->db)),
                new PersonalRow('picked', 'Picked for you', 'model', $picks, needsFullTaste: true),
                self::weekend($only(WeekendShows::withVotes(25_000))),
                new TasteRows($links, $picks),
                new PersonalRow('short', 'One season, complete', 'filter',
                    $only('t.ended AND (SELECT COUNT(*) FROM anime_seasons n WHERE n.item_id = i.id) = 1')),
                new PersonalRow('gems', 'Hidden gems for you', 'filter', $only('i.imdb_rating >= 8.2 AND s.popularity < 50000')),
                new PopularRow(new PopularityRecommender($this->db, $catalog), 'Popular with everyone', 'Popular shows'),
            ],
            display: ['picked', 'seasons', 'new', 'weekend', 'taste', 'short', 'gems', 'popular'],
        );
    }

    private function anime(): Section
    {
        $picks = $this->wellRated($this->neighbors(self::ANIME_METHODS));
        $only = fn(string $condition): Recommender => new FilteredRecommender($picks, $this->db,
            'items i JOIN anime a ON a.item_id = i.id LEFT JOIN anime_airing t ON t.item_id = i.id', $condition);
        $catalog = self::wellRatedFrom('anime');
        return new Section(
            key: self::ANIME,
            countsWhen: self::IS_ANIME,
            catalog: $catalog,
            genres: self::ANIME_GENRES,
            picks: $picks,
            rules: [
                new PersonalRow('seasons', 'New seasons of anime you like', 'season',
                    new NewSeasonRecommender(new SeasonGuide($this->db)), minimum: 1, allLikes: true, showBecause: false),
                new PersonalRow('series', 'More from the stories you love', 'rule',
                    $this->wellRated($this->neighbors(self::STORY_METHODS)), minimum: 1, allLikes: true),
                new PersonalRow('new', 'New anime for you', 'new', new NewReleaseRecommender($picks, $this->db)),
                new PersonalRow('picked', 'Picked for you', 'model', $picks, needsFullTaste: true),
                self::weekend($only(WeekendShows::withVotes(5_000))),   // even famous anime get few votes on IMDb
                new BecauseRows($picks),
                new PersonalRow('films', 'Anime films for you', 'filter', $only("a.format = 'MOVIE'")),
                new PersonalRow('short', 'Short series for you', 'filter', $only("a.format <> 'MOVIE' AND a.episodes BETWEEN 2 AND 13")),
                new PersonalRow('gems', 'Hidden gems for you', 'filter', $only('a.score >= 7.7 AND a.popularity_rank > 300')),
                new PopularRow(new PopularityRecommender($this->db, $catalog), 'Popular with anime fans', 'Popular anime'),
            ],
            display: ['picked', 'seasons', 'new', 'weekend', 'series', 'because', 'films', 'short', 'gems', 'popular'],
        );
    }

    private static function weekend(Recommender $fitting): RowRule
    {
        return new PersonalRow('weekend', 'Finish it this weekend', 'weekend', $fitting, showBecause: false);
    }

    private function neighbors(array $methods): NeighborRecommender
    {
        return new NeighborRecommender(new NeighborLinks($this->db, $methods), $this->decay);
    }

    private function wellRated(Recommender $recommender): Recommender
    {
        return new WellRatedRecommender($recommender, $this->weak);
    }

    /** The catalog of a section: everything in its table, except the weak and the hidden titles. */
    private static function wellRatedFrom(string $table): string
    {
        return "SELECT c.item_id AS id, c.popularity, c.genres FROM $table c JOIN items i ON i.id = c.item_id WHERE " . WeakTitles::GOOD_ENOUGH
            . ' AND ' . HiddenTitles::SHOWN;
    }
}
