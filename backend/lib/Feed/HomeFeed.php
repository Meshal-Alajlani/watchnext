<?php
declare(strict_types=1);

// Builds the rows of one section's page for one user. It doesn't know which rows there are: the section's
// rules say that. What it takes care of, for every section: each movie appears in one row only, movies the
// user already rated or saved never appear, and Hide 18+ is respected.
final class HomeFeed
{
    private const ROW_SIZE = 21;               // about three screens; the page's top card takes five of the first row
    private const CANDIDATES = 90;             // how many each row asks for, to have spares

    private array $shown = [];

    public function __construct(private PDO $db, private CachedCatalog $catalog)
    {
    }

    /** @return array{likes: int, rows: list<array{key: string, title: string, source: string, items: list<array>}>} */
    public function build(array $user, Section $section): array
    {
        $this->shown = [];
        $taste = Taste::of($this->db, (int) $user['id'], $section);
        $saved = $this->db->prepare('SELECT item_id FROM watchlist WHERE user_id = ?');
        $saved->execute([$user['id']]);
        $exclude = $taste->rated + array_fill_keys($saved->fetchAll(PDO::FETCH_COLUMN), true);

        /** @var list<FeedRow> $plan */
        $plan = array_merge(...array_map(static fn(RowRule $rule): array => $rule->rows($taste), $section->rules));
        $candidates = array_map(
            static fn(FeedRow $row): array => $row->recommender->recommend($row->likes, $exclude, self::CANDIDATES),
            $plan
        );
        $hideMature = (bool) $user['hide_mature'];
        if ($hideMature) {
            // Age ratings for the top of every row in one parallel call, instead of row by row.
            $this->catalog->details(array_merge(...array_map(fn(array $c) => array_slice(array_keys($c), 0, self::ROW_SIZE), $candidates)));
        }

        $rows = [];                            // [the row, its movies as id => the like behind it]
        foreach ($plan as $i => $row) {
            $chosen = $this->choose($candidates[$i], $hideMature);
            if (count($chosen) >= $row->minimum) {
                $this->shown += $chosen;
                $rows[] = [$row, $chosen];
            }
        }
        $place = array_flip($section->display);
        $rank = static fn(FeedRow $row): int => $place[explode(':', $row->key)[0]] ?? count($place);
        usort($rows, static fn(array $a, array $b): int => $rank($a[0]) <=> $rank($b[0]));

        // One call for the posters of every movie on the page (fetched in parallel, then cached).
        $details = $this->catalog->details(array_merge(...array_map(static fn(array $r): array => array_keys($r[1]), $rows)));
        $out = [];
        foreach ($rows as [$row, $chosen]) {
            $items = [];
            foreach ($chosen as $id => $because) {
                if (isset($details[$id])) {
                    $items[] = ['item' => $details[$id], 'because' => $row->showBecause ? $taste->because($because) : null];
                }
            }
            $out[] = ['key' => $row->key, 'title' => $row->title, 'source' => $row->source, 'items' => $items];
        }
        return ['likes' => $taste->count(), 'rows' => $out];
    }

    /** Up to ROW_SIZE candidates not shown in an earlier row. @return array<string, ?string> id => because */
    private function choose(array $candidates, bool $hideMature): array
    {
        $ids = array_map('strval', array_keys(array_diff_key($candidates, $this->shown)));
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
