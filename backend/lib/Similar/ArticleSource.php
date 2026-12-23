<?php
declare(strict_types=1);

// How alike two titles are by the words of their Wikipedia articles and descriptions. A rare word they share
// ("profiler") says much more than a common one ("detective"), so each word counts by how rare it is (TF-IDF with
// cosine similarity). It knows that Mindhunter and Manhunt are both about FBI agents who study a killer.
final class ArticleSource implements CrossSimilaritySource
{
    private const KEEP = 300;                  // related titles kept per title
    private const TOO_COMMON = 0.12;           // a word in more than 12% of the articles says nothing
    private const WORDS = 200;                 // the words that say most about a title
    private const SHORT = 40;                  // an article with only this many of them says less
    private const DESCRIPTION_COUNTS = 3;      // a word of the description counts as many times as this

    public function __construct(private WikipediaArticles $articles)
    {
    }

    public function links(array $films): array
    {
        return iterator_to_array($this->between($films, $films));
    }

    public function between(array $titles, array $shows): Generator
    {
        $rarity = $this->rarity($shows);
        $showsWith = [];                       // word => [show => how much the word says about it]
        foreach ($this->important($shows, $rarity) as $id => $words) {
            foreach ($words as $word => $value) {
                $showsWith[$word][$id] = $value;
            }
        }
        // Only titles that share a word are ever compared, instead of every title with every show.
        foreach ($this->important($titles, $rarity) as $id => $words) {
            $alike = [];
            foreach ($words as $word => $value) {
                foreach ($showsWith[$word] ?? [] as $show => $its) {
                    $alike[$show] = ($alike[$show] ?? 0.0) + $value * $its;
                }
            }
            unset($alike[$id]);
            yield $id => ScoreList::best($alike, self::KEEP);
        }
    }

    /** @return array<string, float>  word => how much it says, without the words that say nothing */
    private function rarity(array $shows): array
    {
        $in = [];                              // word => how many articles have it
        $total = count($shows);
        foreach ($this->words($shows) as $words) {
            foreach ($words as $word => $_) {
                $in[$word] = ($in[$word] ?? 0) + 1;
            }
        }
        $in = array_filter($in, static fn(int $count): bool => $count > 1 && $count <= $total * self::TOO_COMMON);
        return array_map(static fn(int $count): float => log($total / $count), $in);
    }

    /**
     * The words that say most about each title. Multiplied and added up, two titles' values give how alike they are.
     * @return Generator<string, array<string, float>>  title => [word => value]
     */
    private function important(array $titles, array $rarity): Generator
    {
        foreach ($this->words($titles) as $id => $words) {
            $values = array_intersect_key($rarity, $words);
            foreach ($values as $word => &$value) {
                $value *= 1 + log($words[$word]);
            }
            unset($value);
            $values = ScoreList::best($values, self::WORDS);
            $length = sqrt(array_sum(array_map(static fn(float $value): float => $value ** 2, $values))) ?: 1.0;
            $sure = sqrt(count($values) / (count($values) + self::SHORT));
            yield $id => array_map(static fn(float $value): float => $value / $length * $sure, $values);
        }
    }

    /** @return Generator<string, array<string, int>>  title => [word => how often it is in the article and the description] */
    private function words(array $titles): Generator
    {
        $pages = array_map(static fn(array $title): string => $title['page'] ?? '', $titles);
        foreach ($this->articles->of($pages) as $id => $words) {
            foreach (Words::in($titles[$id]['plot'] ?? '') as $word) {
                $words[$word] = ($words[$word] ?? 0) + self::DESCRIPTION_COUNTS;
            }
            yield $id => $words;
        }
    }
}
