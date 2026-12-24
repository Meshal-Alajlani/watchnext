<?php
declare(strict_types=1);

// Shared by all controllers: database, catalog, current user, and turning item rows into movie cards.
abstract class Controller
{
    private const NO_STATE = ['myRating' => null, 'inWatchlist' => false, 'mySeason' => null, 'myEpisode' => null];

    public function __construct(
        protected PDO $db,
        protected CachedCatalog $catalog,
        protected Auth $auth,
    ) {
    }

    // Movie cards in the same order as $rows, each with the signed-in user's own state (see userState),
    // and for series their seasons.
    protected function cards(array $rows): array
    {
        $state = $this->userState(array_column($rows, 'id'));
        $series = array_filter($rows, static fn(array $row): bool => $row['kind'] === 'tv');
        $seasons = (new SeasonGuide($this->db))->of(array_column($series, 'id'));
        $cards = [];
        foreach ($rows as $row) {
            $cards[] = ItemPresenter::summary($row) + ($state[$row['id']] ?? self::NO_STATE)
                + ['seasons' => $seasons[$row['id']] ?? null];
        }
        return $cards;
    }

    protected function hideMature(): bool
    {
        return (bool) ($this->auth->user()['hide_mature'] ?? false);
    }

    /** Rows for cards, by id. With Hide 18+ on, the age ratings are looked up first and 18+ titles are left out. */
    protected function visible(array $ids): array
    {
        return $this->hideMature()
            ? array_filter($this->catalog->details($ids), static fn(array $row): bool => !ItemPresenter::isMature($row['age_rating']))
            : $this->catalog->cards($ids);
    }

    /** Titles that can't be suggested, as id => true: the hidden ones, and what the signed-in user already rated, saved or started. */
    protected function notToSuggest(): array
    {
        $user = $this->auth->user();
        return $this->catalog->hidden->ids() + ($user === null ? [] : (new KnownTitles($this->db))->of((int) $user['id']));
    }

    protected function requireValidId(string $id): void
    {
        if (!CachedCatalog::isValidId($id)) {
            throw new ApiError(400, 'Not a valid IMDb id (example: tt0816692)');
        }
    }

    /** The user's thumb, watchlist choice, season and episode for each title. @return array<string, array{myRating: ?string, inWatchlist: bool, mySeason: ?int, myEpisode: ?int}> */
    protected function userState(array $ids): array
    {
        $user = $this->auth->user();
        if ($user === null || !$ids) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ids), '?'));
        $state = array_fill_keys($ids, self::NO_STATE);
        $ratings = $this->db->prepare("SELECT item_id, liked FROM ratings WHERE user_id = ? AND item_id IN ($in)");
        $ratings->execute([$user['id'], ...$ids]);
        foreach ($ratings as $r) {
            $state[$r['item_id']]['myRating'] = (int) $r['liked'] === 1 ? 'like' : 'dislike';
        }
        $watchlist = $this->db->prepare("SELECT item_id FROM watchlist WHERE user_id = ? AND item_id IN ($in)");
        $watchlist->execute([$user['id'], ...$ids]);
        foreach ($watchlist->fetchAll(PDO::FETCH_COLUMN) as $id) {
            $state[$id]['inWatchlist'] = true;
        }
        foreach (array_intersect_key((new SeasonProgress($this->db))->of((int) $user['id']), $state) as $id => $place) {
            ['season' => $state[$id]['mySeason'], 'episode' => $state[$id]['myEpisode']] = $place;
        }
        return $state;
    }
}
