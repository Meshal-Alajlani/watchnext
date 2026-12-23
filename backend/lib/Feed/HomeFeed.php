<?php
declare(strict_types=1);

// Builds the rows of one section's page for one user. It doesn't know which rows there are: the section's
// rules say that. What it takes care of, for every section: each movie appears in one row only, movies the
// user already rated or saved never appear, and Hide 18+ is respected.
final class HomeFeed
{
    public const TOP_CARD = 5;                 // how many of the 'picked' row the page shows in its big top card
    private const ROW_SIZE = 16 + self::TOP_CARD;   // about three screens
    private const CANDIDATES = 90;             // how many each row asks for, to have spares

    public function __construct(private PDO $db, private CachedCatalog $catalog)
    {
    }

    /** @return array{likes: int, rows: list<array{key: string, title: string, source: string, items: list<array>}>} */
    public function build(array $user, Section $section): array
    {
        $taste = Taste::of($this->db, (int) $user['id'], $section);
        $plan = array_merge(...array_map(static fn(RowRule $rule): array => $rule->rows($taste), $section->rules));
        $rows = $this->fill($plan, $taste->rated + $this->saved((int) $user['id']), (bool) $user['hide_mature']);
        return ['likes' => $taste->count(), 'rows' => $this->present(self::ordered($rows, $section->display), $taste)];
    }

    /** What is on the user's watchlist. @return array<string, true>  ids, as keys */
    private function saved(int $userId): array
    {
        $saved = $this->db->prepare('SELECT item_id FROM watchlist WHERE user_id = ?');
        $saved->execute([$userId]);
        return array_fill_keys($saved->fetchAll(PDO::FETCH_COLUMN), true);
    }

    /**
     * Chooses the movies of every row. The rows that come first in the plan choose first.
     * @param list<FeedRow> $plan  @return list<array{FeedRow, array<string, ?string>}>  the row, and its movies as id => the like behind it
     */
    private function fill(array $plan, array $exclude, bool $hideMature): array
    {
        $candidates = array_map(
            static fn(FeedRow $row): array => $row->recommender->recommend($row->likes, $exclude, self::CANDIDATES),
            $plan
        );
        if ($hideMature) {
            // Age ratings for the top of every row in one parallel call, instead of row by row.
            $this->catalog->details(array_merge(...array_map(fn(array $c) => array_slice(array_keys($c), 0, self::ROW_SIZE), $candidates)));
        }
        $rows = $shown = [];
        foreach ($plan as $i => $row) {
            $chosen = $this->choose(array_diff_key($candidates[$i], $shown), $hideMature);
            if (count($chosen) >= $row->minimum) {
                $shown += $chosen;
                $rows[] = [$row, $chosen];
            }
        }
        return $rows;
    }

    /** Puts the rows in the order of the page. @param list<string> $display  the keys of the rows, top first */
    private static function ordered(array $rows, array $display): array
    {
        $place = array_flip($display);
        $rank = static fn(FeedRow $row): int => $place[explode(':', $row->key)[0]] ?? count($place);
        usort($rows, static fn(array $a, array $b): int => $rank($a[0]) <=> $rank($b[0]));
        return $rows;
    }

    /** The rows as the site shows them. One call gets the posters of everything on the page. */
    private function present(array $rows, Taste $taste): array
    {
        $details = $this->catalog->cards(array_merge(...array_map(static fn(array $r): array => array_keys($r[1]), $rows)));
        $out = [];
        foreach ($rows as [$row, $chosen]) {
            $items = [];
            foreach (array_intersect_key($chosen, $details) as $id => $because) {
                $items[] = ['item' => $details[$id], 'because' => $row->showBecause ? $taste->because($because) : null];
            }
            $out[] = ['key' => $row->key, 'title' => $row->title, 'source' => $row->source, 'items' => $items];
        }
        return $out;
    }

    /** Up to ROW_SIZE of the candidates, best first. @return array<string, ?string> id => because */
    private function choose(array $candidates, bool $hideMature): array
    {
        $ids = array_map('strval', array_keys($candidates));
        if (!$hideMature) {
            $ids = array_slice($ids, 0, self::ROW_SIZE);
        }
        $chosen = [];
        while ($ids && count($chosen) < self::ROW_SIZE) {
            $batch = array_splice($ids, 0, self::ROW_SIZE - count($chosen));
            if ($hideMature) {
                // The age rating comes from OMDb, so details are needed before deciding.
                // A movie whose rating is still unknown is left out rather than risk showing an 18+ film.
                $rows = $this->catalog->details($batch);
                $batch = array_filter($batch, fn(string $id) => isset($rows[$id])
                    && $rows[$id]['details_fetched_at'] !== null && !ItemPresenter::isMature($rows[$id]['age_rating']));
            }
            foreach ($batch as $id) {
                $chosen[$id] = $candidates[$id]['because'];
            }
        }
        return $chosen;
    }
}
