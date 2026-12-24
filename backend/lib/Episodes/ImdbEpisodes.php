<?php
declare(strict_types=1);

// Which episodes a series has, from the file IMDb publishes every day.
final class ImdbEpisodes
{
    /**
     * @param array<string, mixed> $series  IMDb ids as keys
     * @return array<string, string>  each episode's own IMDb id => its place, "tt0903747 5 16": series, season, episode.
     *         One short text each, because there are half a million of them.
     */
    public function of(array $series): array
    {
        $file = new ImdbFile('title.episode.tsv.gz', ['tconst', 'parentTconst', 'seasonNumber', 'episodeNumber'], atLeast: 5_000_000);
        $places = [];
        foreach ($file->rows() as [$id, $parent, $season, $episode]) {
            if (array_key_exists($parent, $series) && (int) $season > 0 && (int) $episode > 0) {   // specials have no numbers
                $places[$id] = "$parent $season $episode";
            }
        }
        return $places;
    }
}
