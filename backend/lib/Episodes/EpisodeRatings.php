<?php
declare(strict_types=1);

// Reads and changes the episode_ratings table, and nothing else.
// A whole season is one row, so a title's page needs one short lookup.
final class EpisodeRatings
{
    private const BATCH = 500;

    public function __construct(private PDO $db)
    {
    }

    /**
     * @param list<string> $ids
     * @return array<string, list<array{season: int, episodes: list<array{number: int, rating: ?float}>}>>  by id, without
     *         the titles that have none
     */
    public function of(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $in = implode(',', array_fill(0, count($ids), '?'));
        $rows = $this->db->prepare("SELECT item_id, season, episodes FROM episode_ratings WHERE item_id IN ($in) ORDER BY item_id, season");
        $rows->execute(array_values($ids));
        $seasons = [];
        foreach ($rows as $row) {
            $seasons[$row['item_id']][] = [
                'season' => (int) $row['season'],
                'episodes' => array_map(static fn(array $episode): array => ['number' => $episode[0], 'rating' => $episode[1]],
                    json_decode($row['episodes'], true, 512, JSON_THROW_ON_ERROR)),
            ];
        }
        return $seasons;
    }

    /**
     * Makes the table say exactly this. Only what changed is written.
     * @param array<string, array<int, array<int, ?float>>> $series  from RatedSeasons
     * @return int  how many seasons changed
     */
    public function replaceAll(array $series): int
    {
        $new = self::rows($series);
        $old = $this->db->query("SELECT CONCAT(item_id, ' ', season), episodes FROM episode_ratings")->fetchAll(PDO::FETCH_KEY_PAIR);
        $changed = array_diff_assoc($new, $old);
        $gone = array_diff_key($old, $new);
        $this->db->beginTransaction();
        foreach (array_chunk($changed, self::BATCH, true) as $batch) {
            $this->save($batch);
        }
        $delete = $this->db->prepare('DELETE FROM episode_ratings WHERE item_id = ? AND season = ?');
        foreach (array_keys($gone) as $key) {
            $delete->execute(explode(' ', $key));
        }
        $this->db->commit();
        return count($changed) + count($gone);
    }

    /** @return array<string, string>  "tt0903747 5" => "[[1,9.2],[2,8.8]]" */
    private static function rows(array $series): array
    {
        $rows = [];
        foreach ($series as $id => $seasons) {
            foreach ($seasons as $season => $episodes) {
                $rows["$id $season"] = json_encode(array_map(null, array_keys($episodes), array_values($episodes)), JSON_THROW_ON_ERROR);
            }
        }
        return $rows;
    }

    /** @param array<string, string> $rows  from rows() */
    private function save(array $rows): void
    {
        $values = [];
        foreach ($rows as $key => $episodes) {
            [$id, $season] = explode(' ', $key);
            array_push($values, $id, $season, $episodes);
        }
        $this->db->prepare('INSERT INTO episode_ratings (item_id, season, episodes) VALUES ' . implode(',', array_fill(0, count($rows), '(?, ?, ?)'))
            . ' ON DUPLICATE KEY UPDATE episodes = VALUES(episodes)')->execute($values);
    }
}
