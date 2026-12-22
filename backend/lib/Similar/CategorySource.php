<?php
declare(strict_types=1);

// What a film is about, from its Wikipedia categories. Sharing a rare category ("Live-action films based
// on DC Comics") says much more than sharing a common one ("Action films"), so each category counts by how
// rare it is (TF-IDF with cosine similarity). It works for a film on its first day, with no ratings.
final class CategorySource implements SimilaritySource
{
    private const KEEP = 150;                  // related films kept per film
    private const TOO_COMMON = 0.12;           // a category on more than 12% of the films says nothing

    // How and where a film was made or released, and its awards: true, but not what it is about.
    private const NOISE = '/shot (in|at|on|by)|4DX|IMAX|ScreenX|Dolby|D-Box|3D films|award|winner|winning'
        . '|controvers|pandemic|postponed|suspended|language|films set in (the )?\d|censored|motion capture'
        . '|StageCraft|filmed|^\d{4} films$|^\d{4}$/i';

    /** @param string $alsoNoise  more categories to leave out, as a regular expression */
    public function __construct(private WikipediaCategories $categories, private string $alsoNoise = '/^$/')
    {
    }

    public function links(array $films): array
    {
        $tags = $this->tags($films);
        $filmsByTag = [];
        foreach ($tags as $id => $list) {
            foreach ($list as $tag) {
                $filmsByTag[$tag][] = $id;
            }
        }
        $total = count($tags);
        $weight = [];                          // squared, because both films of a pair have the tag
        foreach ($filmsByTag as $tag => $ids) {
            $count = count($ids);
            if ($count > 1 && $count < $total * self::TOO_COMMON) {
                $weight[$tag] = log($total / $count) ** 2;
            }
        }
        $length = [];
        foreach ($tags as $id => $list) {
            $length[$id] = sqrt(array_sum(array_intersect_key($weight, array_flip($list)))) ?: 1.0;
        }

        // Only films that share a tag are ever compared, instead of every film with every other one.
        $links = [];
        foreach ($tags as $id => $list) {
            $shared = [];
            foreach ($list as $tag) {
                $value = $weight[$tag] ?? null;
                if ($value !== null) {
                    foreach ($filmsByTag[$tag] as $other) {
                        $shared[$other] = ($shared[$other] ?? 0.0) + $value;
                    }
                }
            }
            unset($shared[$id]);
            foreach ($shared as $other => &$score) {
                $score /= $length[$id] * $length[$other];
            }
            unset($score);
            arsort($shared);
            $links[$id] = array_slice($shared, 0, self::KEEP, true);
        }
        return $links;
    }

    /** @return array<string, list<string>> film => the categories that describe it */
    private function tags(array $films): array
    {
        $all = $this->categories->of(array_column($films, 'page'));
        $tags = [];
        foreach ($films as $id => $film) {
            $list = [];
            foreach ($all[$film['page']] ?? [] as $category) {
                if (!preg_match(self::NOISE, $category) && !preg_match($this->alsoNoise, $category)) {
                    // "2026 horror thriller films" and "2019 horror thriller films" are the same subject.
                    $list[preg_replace(['/^\d{4}s? /', '/^(American|British) /'], '', $category)] = true;
                }
            }
            if ($list) {
                $tags[$id] = array_map('strval', array_keys($list));
            }
        }
        return $tags;
    }
}
