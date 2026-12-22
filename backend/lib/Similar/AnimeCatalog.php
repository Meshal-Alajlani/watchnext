<?php
declare(strict_types=1);

// The anime in our database, for the weekly builder: reads them all, and adds the ones that are newer than the model.
final class AnimeCatalog
{
    // Where an anime was shown, who published it and what it was made from: true, but not what it is about.
    public const NOISE = '/^(\d{4}|Anime (series|films) based on|Upcoming|Television shows|Crunchyroll|Funimation|Muse Communication'
        . '|Medialink|Aniplex|Sentai|NBCUniversal|Netflix|Viz Media|Yen Press|Seven Seas|Kodansha|Shueisha|Shogakukan|Kadokawa|Square Enix'
        . '|Hakusensha|Akita Shoten|Futabasha)|original programming|television series debuts|adapted into|franchises$|^Discotek|Bandai'
        . '|^Manga (publ|series)|magazine/i';

    // TVmaze's names for the genres we use.
    private const GENRES = ['Science-Fiction' => 'Sci-Fi', 'Thriller' => 'Suspense'];
    private const SKIP_GENRES = ['Anime', 'Children', 'Family', 'Adult'];

    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, array{kind: string, year: ?int, names: list<?string>, inModel: bool}>  by IMDb id, best known first */
    public function all(): array
    {
        $all = [];
        foreach ($this->db->query(
            'SELECT i.id, i.kind, i.title, i.year, a.other_title, a.popularity FROM anime a JOIN items i ON i.id = a.item_id
             ORDER BY a.popularity DESC, i.id'
        ) as $row) {
            $all[$row['id']] = [
                'kind' => $row['kind'],
                'year' => $row['year'] === null ? null : (int) $row['year'],
                'names' => [$row['title'], $row['other_title']],
                'inModel' => (int) $row['popularity'] > 0,
            ];
        }
        return $all;
    }

    /** @param array<string, array> $shows  from AnimeShows, by IMDb id */
    public function addSeries(array $shows): int
    {
        return $this->add(array_map(static fn(array $show): array => [
            'kind' => 'tv',
            'title' => $show['name'],
            'year' => $show['year'],
            'format' => $show['online'] ? 'ONA' : 'TV',
            'genres' => implode('|', array_map(static fn(string $genre): string => self::GENRES[$genre] ?? $genre,
                array_diff($show['genres'], self::SKIP_GENRES))) ?: null,
        ], $shows));
    }

    /** @param array<string, array{page: string, year: int}> $films */
    public function addFilms(array $films): int
    {
        return $this->add(array_map(static fn(array $film): array => [
            'kind' => 'movie',
            'title' => preg_replace('/ \((\d{4} )?([\p{L}-]+ )*film\)$/u', '', $film['page']),   // "Look Back (film)" -> "Look Back"
            'year' => $film['year'],
            'format' => 'MOVIE',
            'genres' => null,
        ], $films));
    }

    /**
     * Which new anime belong to a story we know, by their names: "Dan Da Dan: Evil Eye" continues "Dan Da Dan".
     * @param list<string> $newIds  @return array<string, array<string, float>>  both directions, for item_neighbors
     */
    public function stories(array $newIds): array
    {
        $names = $this->db->query(
            'SELECT i.id, i.title, a.popularity FROM anime a JOIN items i ON i.id = a.item_id ORDER BY a.popularity DESC'
        )->fetchAll(PDO::FETCH_UNIQUE);
        $most = max(1, (int) (reset($names)['popularity'] ?? 1));
        $links = [];
        foreach ($newIds as $new) {
            foreach ($names as $id => $known) {
                $rest = str_starts_with($names[$new]['title'] ?? '', $known['title']) ? substr($names[$new]['title'], strlen($known['title'])) : '';
                if (preg_match('/^(:| [–-] | the movie\b| season\b| \d$)/iu', $rest)) {
                    $links[$id][$new] = 1.0;               // the newest part first
                    $links[$new][$id] = max(0.0001, round((int) $known['popularity'] / $most, 4));
                }
            }
        }
        return $links;
    }

    private function add(array $anime): int
    {
        $item = $this->db->prepare('INSERT IGNORE INTO items (id, kind, title, year, genres) VALUES (?, ?, ?, ?, ?)');
        // Rank 65535 = the end of the list: nobody has rated these yet.
        $facts = $this->db->prepare('INSERT IGNORE INTO anime (item_id, format, genres, popularity, popularity_rank) VALUES (?, ?, ?, 0, 65535)');
        $added = 0;
        $this->db->beginTransaction();
        foreach ($anime as $id => $row) {
            $item->execute([$id, $row['kind'], mb_substr($row['title'], 0, 255), $row['year'], $row['genres']]);
            $facts->execute([$id, $row['format'], $row['genres']]);
            $added += $facts->rowCount();
        }
        $this->db->commit();
        return $added;
    }
}
