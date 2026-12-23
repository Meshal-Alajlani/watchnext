<?php
declare(strict_types=1);

// Shared by all controllers: database, catalog, current user, and turning item rows into movie cards.
abstract class Controller
{
    public function __construct(
        protected PDO $db,
        protected CachedCatalog $catalog,
        protected Auth $auth,
    ) {
    }

    // Movie cards in the same order as $rows, each with the signed-in user's thumbs and watchlist state,
    // and for series their seasons.
    protected function cards(array $rows): array
    {
        $state = $this->userState(array_column($rows, 'id'));
        $series = array_filter($rows, static fn(array $row): bool => $row['kind'] === 'tv');
        $seasons = (new SeasonGuide($this->db))->of(array_column($series, 'id'));
        $cards = [];
        foreach ($rows as $row) {
            $cards[] = ItemPresenter::summary($row) + ($state[$row['id']] ?? ['myRating' => null, 'inWatchlist' => false])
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

    /** Movies the signed-in user already rated or saved to the watchlist, as id => true. Empty when signed out. */
    protected function knownIds(): array
    {
        $user = $this->auth->user();
        if ($user === null) {
            return [];
        }
        $stmt = $this->db->prepare(
            'SELECT item_id FROM ratings WHERE user_id = ? UNION SELECT item_id FROM watchlist WHERE user_id = ?'
        );
        $stmt->execute([$user['id'], $user['id']]);
        return array_fill_keys($stmt->fetchAll(PDO::FETCH_COLUMN), true);
    }

    protected function requireValidId(string $id): void
    {
        if (!CachedCatalog::isValidId($id)) {
            throw new ApiError(400, 'Not a valid IMDb id (example: tt0816692)');
        }
    }

    /** @return array<string, array{myRating: ?string, inWatchlist: bool}> */
    protected function userState(array $ids): array
    {
        $user = $this->auth->user();
        if ($user === null || !$ids) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ids), '?'));
        $state = [];
        foreach ($ids as $id) {
            $state[$id] = ['myRating' => null, 'inWatchlist' => false];
        }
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
        return $state;
    }
}
