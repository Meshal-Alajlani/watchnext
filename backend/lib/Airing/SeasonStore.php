<?php
declare(strict_types=1);

// Saves what TVmaze says about a show's seasons. SeasonGuide reads it.
final class SeasonStore
{
    public function __construct(private PDO $db)
    {
    }

    /**
     * Remembers which TVmaze show each of our series is and how long its episodes are, and borrows its poster, summary
     * and episode length until OMDb gives us its own.
     * @param array<string, array> $matches  from AnimeShows or TvShows
     */
    public function link(array $matches): int
    {
        $link = $this->db->prepare(
            'INSERT INTO anime_airing (item_id, tvmaze_id, episode_minutes) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE read_at = IF(tvmaze_id = VALUES(tvmaze_id), read_at, 0), tvmaze_id = VALUES(tvmaze_id),
                 episode_minutes = VALUES(episode_minutes)'
        );
        $borrow = $this->db->prepare(
            'UPDATE items SET poster_url = COALESCE(poster_url, ?), plot = COALESCE(plot, ?), runtime = COALESCE(runtime, ?) WHERE id = ?'
        );
        $this->db->beginTransaction();
        foreach ($matches as $id => $show) {
            $link->execute([$id, $show['id'], $show['minutes']]);
            $borrow->execute([$show['poster'], $show['plot'], $show['runtime'], $id]);
        }
        $this->db->commit();
        return count($matches);
    }

    /** The shows TVmaze changed since we last read them. @param array<int, int> $changes  @return array<int, string> TVmaze id => our id */
    public function outdated(array $changes): array
    {
        $old = [];
        foreach ($this->db->query('SELECT tvmaze_id, item_id, read_at FROM anime_airing ORDER BY read_at, item_id') as $row) {
            if (($changes[$row['tvmaze_id']] ?? 1) > (int) $row['read_at']) {
                $old[(int) $row['tvmaze_id']] = $row['item_id'];
            }
        }
        return $old;
    }

    /** @param ?array $show  one show from TvMazeClient::shows() */
    public function save(string $id, ?array $show): void
    {
        [$aired, $next] = self::episodes($show['_embedded']['episodes'] ?? [], date('Y-m-d'));
        $ended = ($show['status'] ?? 'Ended') === 'Ended';
        $this->db->beginTransaction();
        $this->db->prepare('DELETE FROM anime_seasons WHERE item_id = ?')->execute([$id]);
        $insert = $this->db->prepare('INSERT INTO anime_seasons (item_id, number, name, starts_on, ends_on, episodes) VALUES (?, ?, ?, ?, ?, ?)');
        foreach ($show['_embedded']['seasons'] ?? [] as $season) {
            // A season without a date was announced. On a finished show it's a leftover, like a recap.
            if ($season['premiereDate'] || !$ended) {
                $insert->execute([$id, $season['number'], self::seasonName((string) $season['name'], $show['name']),
                    $season['premiereDate'], $season['endDate'], $aired[$season['number']] ?? 0]);
            }
        }
        $this->db->prepare(
            'UPDATE anime_airing SET ended = ?, next_episode_on = ?, next_episode_season = ?, read_at = ? WHERE item_id = ?'
        )->execute([(int) $ended, $next['airdate'] ?? null, $next['season'] ?? null, $show['updated'] ?? time(), $id]);
        $this->db->commit();
    }

    /** @return array{array<int, int>, ?array}  how many episodes of each season are out, and the next one to come */
    private static function episodes(array $episodes, string $today): array
    {
        $aired = [];
        $next = null;
        foreach ($episodes as $episode) {
            if ($episode['type'] !== 'regular' || !$episode['airdate']) {
                continue;
            }
            if ($episode['airdate'] <= $today) {
                $aired[$episode['season']] = ($aired[$episode['season']] ?? 0) + 1;
            } elseif ($next === null || $episode['airdate'] < $next['airdate']) {
                $next = $episode;
            }
        }
        return [$aired, $next];
    }

    // "Jujutsu Kaisen: The Culling Game" -> "The Culling Game". Names without a word, like "2", say nothing.
    private static function seasonName(string $name, string $show): ?string
    {
        $name = preg_replace('/^' . preg_quote($show, '/') . '[\s:–-]+/iu', '', trim($name));
        return preg_match('/\p{L}{2}/u', $name) && strcasecmp($name, $show) !== 0 ? mb_substr($name, 0, 255) : null;
    }
}
