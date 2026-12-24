<?php
declare(strict_types=1);

// How many seasons an anime has today, and what comes next. Everything is worked out from dates when somebody
// asks, so a season that starts tomorrow counts tomorrow, even if TVmaze isn't read again in between.
final class SeasonGuide
{
    private const NEWS_DAYS = 365;             // a season this young is still news
    private const YEAR = 1900;                 // a season number above this is a year

    public function __construct(private PDO $db)
    {
    }

    /**
     * @param list<string> $ids
     * @return array<string, array{count: ?int, episodes: int, minutes: ?int, perSeason: ?list<int>, latest: ?array, next: ?array}>  series TVmaze knows, by id.
     *         count and perSeason are null for endless shows like One Piece, whose "seasons" are just the years.
     *         perSeason is how many episodes are out in season 1, 2 and so on, and minutes how long all of them take.
     *         latest and next are {season, name, date}; next has no date when it was only announced, and
     *         "continues" when a season that already started has more episodes coming.
     */
    public function of(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ids), '?'));
        $rows = $this->db->prepare(
            'SELECT s.item_id, s.number, s.name, s.starts_on, s.episodes, t.ended, t.next_episode_on, t.next_episode_season, '
                . ShowLength::EPISODE . " AS minutes
             FROM anime_seasons s JOIN anime_airing t ON t.item_id = s.item_id JOIN items i ON i.id = s.item_id
             WHERE s.item_id IN ($in) ORDER BY s.item_id, s.number"
        );
        $rows->execute(array_values($ids));
        $today = date('Y-m-d');
        $guide = [];
        foreach ($rows as $row) {
            $show = &$guide[$row['item_id']];
            $show ??= ['count' => 0, 'episodes' => 0, 'minutes' => $row['minutes'] === null ? null : 0, 'perSeason' => [], 'latest' => null, 'next' => null];
            $season = ['season' => (int) $row['number'], 'name' => $row['name'], 'date' => $row['starts_on']];
            if ($row['starts_on'] !== null && $row['starts_on'] <= $today) {
                $show['count']++;
                $show['episodes'] += (int) $row['episodes'];
                $show['minutes'] = $row['minutes'] === null ? null : $show['episodes'] * (int) $row['minutes'];
                $show['perSeason'][$season['season']] = (int) $row['episodes'];
                $show['latest'] = $season;
                if ($row['next_episode_on'] > $today && (int) $row['next_episode_season'] === $season['season']) {
                    $show['next'] = ['date' => $row['next_episode_on'], 'continues' => true] + $season;
                }
            } elseif ($show['next'] === null && ($row['starts_on'] !== null || !$row['ended'])) {
                $show['next'] = $season + ['continues' => false];
            }
            unset($show);
        }
        foreach ($guide as &$show) {
            $countsYears = ($show['latest'] ?? $show['next'])['season'] > self::YEAR;
            $show['count'] = $countsYears ? null : $show['count'];
            $show['perSeason'] = $countsYears ? null : self::withoutGaps($show['perSeason'], $show['latest']['season'] ?? 0);
        }
        return $guide;
    }

    /** A list from season 1 to the last one. TVmaze lacks a season here and there, and that one has 0 episodes. */
    private static function withoutGaps(array $perSeason, int $last): array
    {
        return array_map(static fn(int $season): int => $perSeason[$season] ?? 0, $last > 0 ? range(1, $last) : []);
    }

    /** The shows with a new season: first the ones still coming, soonest first, then the ones just out. @param list<string> $ids  @return list<string> */
    public function withNews(array $ids): array
    {
        $since = date('Y-m-d', strtotime('-' . self::NEWS_DAYS . ' days'));
        $order = [];
        foreach ($this->of($ids) as $id => $show) {
            if ($show['next'] !== null) {
                $order[$id] = [0, $show['next']['date'] ?? '9999'];
            } elseif ($show['count'] > 1 && $show['latest']['date'] >= $since) {
                $order[$id] = [1, -strtotime($show['latest']['date'])];
            }
        }
        asort($order);
        return array_map('strval', array_keys($order));
    }
}
