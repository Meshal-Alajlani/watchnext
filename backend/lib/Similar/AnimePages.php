<?php
declare(strict_types=1);

// Finds the Wikipedia page of each anime by its names. "Monster" is a page about monsters, so a page only
// counts when its categories say anime or manga; if not, "Monster (manga)" and the other usual names are tried.
final class AnimePages
{
    private const ENDINGS = ['', ' (manga)', ' (TV series)', ' (anime)', ' (film)', ' (novel series)'];
    private const IS_ANIME = '/\b(anime|manga|manhwa|manhua|donghua|light novels|Japanese animated|Chinese animated)\b/i';

    public function __construct(private WikipediaCategories $categories)
    {
    }

    /**
     * @param array<string, list<?string>> $namesOf  id => its names, the best one first
     * @param array<string, true> $changing          ids of new anime, whose pages are still being written
     * @return array<string, string>                 id => page title; anime without a page are left out
     */
    public function find(array $namesOf, array $changing, callable $progress): array
    {
        $tries = array_map(static function (array $names): array {
            $names = array_values(array_unique(array_filter($names)));
            $first = $names[0] ?? null;
            $ending = $first === null ? [] : array_map(static fn(string $end): string => $first . $end, self::ENDINGS);
            // First the plain names, because most pages have them, and then the first name with an ending.
            return array_map(self::pageName(...), array_values(array_unique([...$names, ...$ending])));
        }, $namesOf);

        $found = [];
        for ($round = 0; $tries; $round++) {
            $names = array_filter(array_map(static fn(array $list): ?string => $list[$round] ?? null, $tries));
            $tries = array_intersect_key($tries, $names);
            $again = $round === 0 ? array_values(array_intersect_key($names, $changing)) : [];
            $this->categories->refresh(array_values(array_unique($names)), $again, $progress);
            $known = $this->categories->of($names);
            foreach ($names as $id => $name) {
                if (preg_grep(self::IS_ANIME, $known[$name] ?? [])) {
                    $found[$id] = $name;
                    unset($tries[$id]);
                }
            }
        }
        return $found;
    }

    // Characters that Wikipedia doesn't allow in page titles.
    private static function pageName(string $name): string
    {
        $clean = trim(preg_replace('/\s+/u', ' ', str_replace(['[', ']', '#', '|', '<', '>', '{', '}', '_'], ' ', $name)));
        return mb_strtoupper(mb_substr($clean, 0, 1)) . mb_substr($clean, 1);
    }
}
