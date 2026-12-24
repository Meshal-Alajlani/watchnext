<?php
declare(strict_types=1);

// What a user likes, seen from one section.
// Likes from another section can help out (liked movies on the TV page). They come after the section's own, and
// an older like counts less, so they fill the page at first and fade as the user likes more shows.
final readonly class Taste
{
    private const FULL_AT = 5;                 // from 5 likes on there is enough to build "Picked for you"
    private const RECENT = 200;

    /**
     * @param array<string, array{title: string, director: ?string}> $liked  the section's own first, newest first
     */
    private function __construct(public array $liked)
    {
    }

    public static function of(PDO $db, int $userId, Section $section): self
    {
        $history = $db->prepare(
            "SELECT r.item_id, ($section->countsWhen) AS counts, ($section->helpsWhen) AS helps, i.director,
                    COALESCE(JSON_VALUE(i.omdb_json, '$.Title'), i.title) AS title
             FROM ratings r JOIN items i ON i.id = r.item_id
             WHERE r.user_id = ? AND r.liked = 1 AND " . HiddenTitles::SHOWN . " ORDER BY r.rated_at DESC, r.item_id"
        );
        $history->execute([$userId]);
        $own = [];
        $helping = [];
        foreach ($history as $row) {
            $title = ['title' => $row['title'], 'director' => $row['director']];
            if ((int) $row['counts'] === 1) {
                $own[$row['item_id']] = $title;
            } elseif ((int) $row['helps'] === 1) {
                $helping[$row['item_id']] = $title;
            }
        }
        return new self($own + $helping);
    }

    public function count(): int
    {
        return count($this->liked);
    }

    public function isFull(): bool
    {
        return $this->count() >= self::FULL_AT;
    }

    /** @return list<string>  every liked id, newest first */
    public function likes(): array
    {
        return array_keys($this->liked);
    }

    /** @return list<string>  the newest likes, enough for the model */
    public function recentLikes(): array
    {
        return array_slice($this->likes(), 0, self::RECENT);
    }

    /** The like behind a pick, for "Because you liked X". @return ?array{id: string, title: string} */
    public function because(?string $id): ?array
    {
        return isset($this->liked[$id]) ? ['id' => $id, 'title' => $this->liked[$id]['title']] : null;
    }
}
