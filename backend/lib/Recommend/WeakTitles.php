<?php
declare(strict_types=1);

// Titles that most people on IMDb found weak. The TV and anime sections never suggest them; search still finds them.
// This is the only place that says what weak means.
final class WeakTitles
{
    private const UP_TO = 6.5;                 // out of 10

    /** SQL condition on `items i`: good enough to suggest. A title without a rating yet gets a chance. */
    public const GOOD_ENOUGH = '(i.imdb_rating IS NULL OR i.imdb_rating > ' . self::UP_TO . ')';

    /** @var ?array<string, true> */
    private ?array $ids = null;

    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, true>  ids, as keys. Read once per request. */
    public function ids(): array
    {
        return $this->ids ??= array_fill_keys(
            $this->db->query('SELECT id FROM items WHERE imdb_rating <= ' . self::UP_TO)->fetchAll(PDO::FETCH_COLUMN),
            true
        );
    }
}
