<?php
declare(strict_types=1);

// The topics this site doesn't show: whether a title is mainly about sex or LGBTQ themes. One side character isn't enough.
// This is the only place with that rule. What it gets wrong is put right by hand, in hidden_titles.csv.
final class HiddenTopics
{
    private const IN_TITLE = '/\bsex\b|\bgay\b|\blesbian|\bqueer|\bdrag race\b|\berotic|\bporn|\byaoi\b|\bhentai\b/i';
    private const IN_STORY = '/\bgays?\b|\blesbians?\b|\bqueer|homosexual|bisexual|transgender|transsexual|\btrans (wo)?m[ae]n\b|drag queen|\bLGBT'
        . '|same-sex|sex (comedy|life|lives|workers?|therapist)|erotic|call girl|\bstrippers?\b|porn (star|actor|actress|industry)/i';
    private const GENRES = ['Adult', 'Ecchi', 'Erotica', 'Hentai', 'Boys Love', 'Girls Love'];

    // Wikipedia also puts a title in "LGBTQ-related films" for one side character. So a category has to be about the
    // main story, or a good part of all categories has to agree.
    private const MAIN_CATEGORY = '/(gay|lesbian|bisexual|bisexuality|transgender|LGBTQ).* (romance|romantic)|erotic (drama|romance)|(boys|girls)\' love|yaoi|\(drag|drag \(/i';
    private const RELATED_CATEGORY = '/LGBTQ|\bgay\b|lesbian|queer|homosexual|bisexual|transgender|same-sex|cross-dressing|erotic|sex comed|\bsexuality|about (casual )?sex\b|pornograph|BDSM/i';
    private const LEAST_RELATED = 4;
    private const SHARE_RELATED = 0.2;

    public static function inWords(string $title, ?string $story): bool
    {
        return preg_match(self::IN_TITLE, $title) || preg_match(self::IN_STORY, $story ?? '');
    }

    /** @param ?string $genres  pipe separated, as in our tables */
    public static function inGenres(?string $genres): bool
    {
        return (bool) array_intersect(explode('|', $genres ?? ''), self::GENRES);
    }

    /** @param list<string> $categories  of the title's Wikipedia page */
    public static function inCategories(array $categories): bool
    {
        $related = count(preg_grep(self::RELATED_CATEGORY, $categories));
        return preg_grep(self::MAIN_CATEGORY, $categories)
            || ($related >= self::LEAST_RELATED && $related / count($categories) >= self::SHARE_RELATED);
    }
}
