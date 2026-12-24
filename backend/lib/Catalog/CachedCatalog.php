<?php
declare(strict_types=1);

// Decorator: wraps any CatalogProvider and keeps every answer in the MySQL `items` table,
// so each movie costs one API call ever. The rest of the app only talks to this class, so it is also where hidden
// titles stop: no list, search or page can get them.
final class CachedCatalog implements CatalogProvider
{
    public bool $providerUnavailable = false;    // set when the provider failed during this request
    public readonly HiddenTitles $hidden;
    private int $fetched = 0;
    private array $postponed = [];               // ids to ask the provider about after the answer was sent

    public function __construct(
        private PDO $db,
        private CatalogProvider $provider,
        private int $maxFetchPerRequest = 60,     // protects the daily limit: one page can never use more calls
    ) {
        $this->hidden = new HiddenTitles($db);
    }

    public static function isValidId(string $id): bool
    {
        return (bool) preg_match('/^tt\d{7,10}$/D', $id);
    }

    // Each of these three gives rows of the items table, keyed by id, in the order given. Unknown and hidden ids are left out.

    /** Only what is saved already. */
    public function saved(array $ids): array
    {
        return $this->rows($ids, static fn(?array $row): bool => false);
    }

    /** Enough to show a card. A title that has its poster is ready, so most pages don't wait for the provider at all. */
    public function cards(array $ids): array
    {
        return $this->rows($ids, static fn(?array $row): bool => ($row['poster_url'] ?? null) === null);
    }

    /** Everything about each title, age rating included. */
    public function details(array $ids): array
    {
        return $this->rows($ids, static fn(?array $row): bool => true);
    }

    /** One title for its own page. With a poster and a plot there is enough to show, so the visitor doesn't wait for the rest. */
    public function item(string $id): ?array
    {
        $row = $this->saved([$id])[$id] ?? null;
        if (!isset($row['poster_url'], $row['plot'])) {
            return $this->details([$id])[$id] ?? null;
        }
        if ($row['details_fetched_at'] === null) {
            $this->postponed[] = $id;
        }
        return $row;
    }

    /** Gets what item() left out, for the next visit. Runs after the answer was sent. */
    public function fetchPostponed(): void
    {
        $this->fetch($this->postponed);
    }

    /** Asks about these titles again, even when their details are here already. For what can change, like a release date. */
    public function refresh(array $ids): void
    {
        $this->fetch($ids);
    }

    /** Our own catalog first. If that finds few, OMDb's search fills the rest, unless somebody looks for what the site doesn't show. */
    public function search(string $query, int $limit = 12): array
    {
        $query = trim($query);
        $ids = $this->findSaved($query, $limit);
        if (count($ids) < $limit && mb_strlen($query) >= 3 && !$this->providerUnavailable && !$this->isForHidden($query)) {
            $ids = [...$ids, ...$this->findNew($query, $ids, $limit - count($ids))];
        }
        return $this->cards($ids);
    }

    // The movies, shows and anime we recommend, by any of their titles, so "Shingeki no Kyojin" finds Attack on Titan.
    // The closest titles come first, then the most popular. The sections take turns, so none pushes the others out.
    // The names are looked up first. The title index also holds what the matches are sorted by, so the big rows are
    // only opened for the few that are shown.
    /** @return list<string> ids */
    private function findSaved(string $query, int $limit): array
    {
        $escaped = addcslashes($query, '%_\\');
        $stmt = $this->db->prepare(
            'SELECT found.id FROM (
                 SELECT i.id, i.year,
                        CASE WHEN i.in_model = 1 THEN 1 WHEN s.item_id IS NOT NULL THEN 2 WHEN a.item_id IS NOT NULL THEN 3 ELSE 4 END AS section,
                        IF(i.in_model = 1, i.popularity, COALESCE(s.popularity, a.popularity, i.popularity)) AS popularity,
                        CASE WHEN i.title = ? OR a.other_title = ? THEN 1
                             WHEN i.title LIKE ? OR a.other_title LIKE ? THEN 2 ELSE 3 END AS closeness
                 FROM (SELECT id, title, year, in_model, popularity FROM items WHERE title LIKE ?
                       UNION
                       SELECT m.id, m.title, m.year, m.in_model, m.popularity
                       FROM anime n JOIN items m ON m.id = n.item_id WHERE n.other_title LIKE ?) i
                 LEFT JOIN shows s ON s.item_id = i.id LEFT JOIN anime a ON a.item_id = i.id
                 WHERE ' . HiddenTitles::SHOWN . '
             ) found
             ORDER BY closeness, section = 4,
                      ROW_NUMBER() OVER (PARTITION BY closeness, section ORDER BY popularity DESC, year DESC, id),
                      section
             LIMIT ' . $limit
        );
        $stmt->execute([$query, $query, "$escaped%", "$escaped%", "%$escaped%", "%$escaped%"]);
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }

    /** Is this the name of a hidden title, or the start of it? Then OMDb would only find other titles like it. */
    private function isForHidden(string $query): bool
    {
        $hidden = $this->db->prepare('SELECT 1 FROM items i JOIN hidden_titles h ON h.item_id = i.id WHERE h.hidden AND i.title LIKE ? LIMIT 1');
        $hidden->execute([addcslashes($query, '%_\\') . '%']);
        return HiddenTopics::inWords($query, $query) || $hidden->fetchColumn() !== false;
    }

    /** Asks the provider, and saves what it finds. @param list<string> $known  ids we have already  @return list<string> ids */
    private function findNew(string $query, array $known, int $limit): array
    {
        try {
            $found = $this->provider->search($query);
        } catch (CatalogUnavailable) {
            $this->providerUnavailable = true;
            return [];
        }
        $found = array_column($found, null, 'id');
        $new = array_slice(array_filter(array_diff_key($found, array_flip($known), $this->hidden->ids()),
            static fn(array $title): bool => self::isValidId($title['id']) && !HiddenTopics::inWords($title['title'], null)), 0, $limit);
        $insert = $this->db->prepare('INSERT IGNORE INTO items (id, kind, title, year, poster_url) VALUES (?, ?, ?, ?, ?)');
        foreach ($new as $title) {
            $insert->execute([$title['id'], $title['kind'], mb_substr($title['title'], 0, 255), $title['year'], $title['poster_url']]);
        }
        return array_keys($new);
    }

    /** @param callable(?array): bool $worthAsking  for titles the provider was never asked about: ask now, or show what we have? */
    private function rows(array $ids, callable $worthAsking): array
    {
        $ids = array_values(array_diff(array_unique(array_filter($ids, 'is_string')), array_keys($this->hidden->ids())));
        if (!$ids) {
            return [];
        }
        $rows = $this->load($ids);
        $missing = array_filter($ids, static fn(string $id): bool =>
            ($rows[$id]['details_fetched_at'] ?? null) === null && $worthAsking($rows[$id] ?? null));
        if ($missing && $this->fetch(array_values($missing))) {
            $rows = array_diff_key($this->load($ids), $this->hidden->ids());   // the new details can show that a title has to be hidden
        }
        return array_intersect_key(array_replace(array_flip($ids), $rows), $rows);   // in the order asked for
    }

    /** Asks the provider about these titles, all at the same time, and saves the answers. @return bool  whether anything is new */
    private function fetch(array $ids): bool
    {
        $ids = array_slice($ids, 0, max(0, $this->maxFetchPerRequest - $this->fetched));
        if (!$ids || $this->providerUnavailable) {
            return false;
        }
        $this->fetched += count($ids);
        try {
            $found = $this->provider->details($ids);
        } catch (CatalogUnavailable) {
            $this->providerUnavailable = true;
            return false;
        }
        foreach ($found as $id => $fields) {
            if ($fields === null) {
                $this->markNotFound($id);
            } else {
                $this->save($id, $fields);
            }
        }
        return $found !== [];
    }

    private function load(array $ids): array
    {
        $stmt = $this->db->prepare('SELECT * FROM items WHERE id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
        $stmt->execute($ids);
        $rows = [];
        foreach ($stmt as $row) {
            $rows[$row['id']] = $row;
        }
        return $rows;
    }

    // Keeps the model's columns (title, year, genres, director) and only fills them when empty. Where OMDb has no
    // answer, what other sources gave us stays: the poster, the plot, the runtime and the rating.
    private function save(string $id, array $f): void
    {
        $this->db->prepare(
            'INSERT INTO items (id, kind, title, year, genres, director, age_rating, poster_url, plot, runtime,
                                imdb_rating, actors, omdb_json, details_fetched_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
             ON DUPLICATE KEY UPDATE
                year = COALESCE(year, VALUES(year)), genres = COALESCE(genres, VALUES(genres)),
                director = COALESCE(director, VALUES(director)), age_rating = VALUES(age_rating),
                poster_url = COALESCE(VALUES(poster_url), poster_url), plot = COALESCE(VALUES(plot), plot),
                runtime = COALESCE(VALUES(runtime), runtime), imdb_rating = COALESCE(VALUES(imdb_rating), imdb_rating), actors = VALUES(actors), omdb_json = VALUES(omdb_json),
                details_fetched_at = NOW()'
        )->execute([
            $id,
            $f['kind'],
            mb_substr($f['title'], 0, 255),
            $f['year'],
            self::cut($f['genres'], 255),
            self::cut($f['director'], 400),
            self::cut($f['age_rating'], 20),
            self::cut($f['poster_url'], 500),
            $f['plot'],
            self::cut($f['runtime'], 20),
            $f['imdb_rating'],
            self::cut($f['actors'], 500),
            $f['raw'] ?? null,
        ]);
        if (HiddenTopics::inWords($f['title'], $f['plot']) || HiddenTopics::inGenres($f['genres'])) {
            $this->hidden->hide([$id]);
        }
    }

    // The provider says this id does not exist: remember that, so we do not ask again on every page.
    private function markNotFound(string $id): void
    {
        $this->db->prepare('UPDATE items SET details_fetched_at = NOW() WHERE id = ? AND details_fetched_at IS NULL')->execute([$id]);
    }

    private static function cut(?string $value, int $length): ?string
    {
        return $value === null ? null : mb_substr($value, 0, $length);
    }
}
