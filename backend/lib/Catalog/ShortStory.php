<?php
declare(strict_types=1);

// The start of a long story, in whole sentences. OMDb gives us IMDb's own stories, which are short already and stay
// as they are. Until OMDb was asked about a title, its story comes from TVmaze or Wikipedia, and those can fill a screen.
final class ShortStory
{
    private const LONGEST = 240;               // letters; IMDb's are never longer
    private const SHORTEST = 80;               // less than this says too little
    private const NOT_AN_END = '(?<!\bMr\.|\bMrs\.|\bMs\.|\bDr\.|\bSt\.|\bJr\.|\bSr\.|\bvs\.|\bLt\.|\bSgt\.|\bCapt\.|\bProf\.|\b\p{Lu}\.)';

    public static function of(?string $story): ?string
    {
        if ($story === null || mb_strlen($story) <= self::LONGEST) {
            return $story;
        }
        return self::wholeSentences($story) ?? self::words($story);
    }

    /** As many whole sentences as fit. Null when the first one is too long already. */
    public static function wholeSentences(string $story): ?string
    {
        $fits = '/^.{' . self::SHORTEST . ',' . self::LONGEST . '}(?<=[.!?…])' . self::NOT_AN_END . '["”’\')]*(?=\s)/us';
        return preg_match($fits, $story, $found) ? $found[0] : null;
    }

    private static function words(string $story): string
    {
        $start = mb_substr($story, 0, self::LONGEST);
        return rtrim(mb_substr($start, 0, (int) mb_strrpos($start, ' ')), ' ,;:-–') . '…';
    }
}
