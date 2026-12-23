<?php
declare(strict_types=1);

// The words of an English text, in a form that can be compared: "Killers" and "killer" are the same word.
final class Words
{
    /** @return list<string> */
    public static function in(string $text): array
    {
        preg_match_all('/[a-z]{3,}/', str_replace("'s", '', strtolower($text)), $found);
        return preg_replace(['/(?<=.{4})ies$/', '/(?<=.{4})(ings?|ed)$/', '/(?<=.{3}[^s])s$/'], ['y', '', ''], $found[0]);
    }
}
