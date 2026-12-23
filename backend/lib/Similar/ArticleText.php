<?php
declare(strict_types=1);

// Reads an article as Wikipedia stores it, and takes the parts that say what a film or show is about: no cast, episodes,
// reviews or awards.
final class ArticleText
{
    private const OTHER_SECTIONS = '/cast|episode|accolade|award|broadcast|release|refer|external|home media|ratings|viewer|see also|notes|music|soundtrack'
        . '|syndicat|distribut|marketing|bibliograph|further|merchandis|international|season|dvd|legacy|footnote/i';
    private const STORY = '/premise|plot|synopsis|overview|summary|setting|theme|concept|background/i';
    private const STORY_COUNTS = 3;            // a word of the story counts as many times as this

    /** The words of the introduction and of the sections about the title itself. @return list<string> */
    public static function words(string $article): array
    {
        // Odd parts: the introduction, then the text of each section. Even parts: the section names.
        $parts = preg_split('/^==\s*([^=].*?)\s*==\s*$/m', self::plain($article), -1, PREG_SPLIT_DELIM_CAPTURE);
        $words = Words::in($parts[0]);
        for ($i = 1; $i < count($parts); $i += 2) {
            if (!preg_match(self::OTHER_SECTIONS, $parts[$i])) {
                $times = preg_match(self::STORY, $parts[$i]) ? self::STORY_COUNTS : 1;
                $words = [...$words, ...array_merge(...array_fill(0, $times, Words::in($parts[$i + 1])))];
            }
        }
        return $words;
    }

    /** Takes out what isn't running text: notes, comments, tables, boxes and the code of links. */
    private static function plain(string $article): string
    {
        $text = preg_replace(['/<!--.*?-->/s', '~<ref[^>]*/>~', '~<ref.*?</ref>~s'], ' ', $article);
        do {                                   // boxes can be inside each other, so the inner ones go first
            $text = preg_replace('/\{\{[^{}]*\}\}/', ' ', $text, -1, $count);
        } while ($count);
        $text = preg_replace(['/\{\|.*?\|\}/s', '/<[^>]+>/'], ' ', $text);
        return preg_replace('/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/', '$1', $text);   // [[Serial killer|killers]] => killers
    }
}
