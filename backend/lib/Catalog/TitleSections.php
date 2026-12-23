<?php
declare(strict_types=1);

// Which part of the site a title belongs to, for lists that mix them. Every title has one answer: an anime film is
// an anime, even when the movie model knows it too.
final class TitleSections
{
    public function __construct(private PDO $db)
    {
    }

    /** @param list<string> $ids  @return array<string, string>  id => Sections::MOVIES, TV or ANIME */
    public function of(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $sections = $this->db->prepare(
            'SELECT i.id, CASE WHEN a.item_id IS NOT NULL THEN ? WHEN s.item_id IS NOT NULL OR i.kind = \'tv\' THEN ? ELSE ? END
             FROM items i LEFT JOIN anime a ON a.item_id = i.id LEFT JOIN shows s ON s.item_id = i.id
             WHERE i.id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')'
        );
        $sections->execute([Sections::ANIME, Sections::TV, Sections::MOVIES, ...$ids]);
        return $sections->fetchAll(PDO::FETCH_KEY_PAIR);
    }
}
