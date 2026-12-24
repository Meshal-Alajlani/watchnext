<?php
declare(strict_types=1);

// Shows and anime somebody can start on Friday evening and finish on Sunday.
// This is the only place that says what fits in a weekend.
final class WeekendShows
{
    private const LEAST = 2 * 60;              // minutes; anything shorter is an evening
    private const MOST = 8 * 60;
    private const RATING = 8;                  // on IMDb

    private const STILL_RUNNING = 'EXISTS (SELECT 1 FROM anime_seasons r WHERE r.item_id = i.id AND r.number = t.next_episode_season
        AND r.starts_on <= CURRENT_DATE AND t.next_episode_on > CURRENT_DATE)';

    private const FIT = 'i.imdb_rating >= ' . self::RATING . ' AND ' . ShowLength::ALL . ' BETWEEN ' . self::LEAST . ' AND ' . self::MOST
        . ' AND NOT ' . self::STILL_RUNNING;

    /**
     * SQL condition on `items i` and `anime_airing t`. A new season that starts later is fine: this is the time to catch up.
     * @param int $votes  on IMDb, at least. A high rating from a few people says little.
     */
    public static function withVotes(int $votes): string
    {
        return self::FIT . " AND i.imdb_votes >= $votes";
    }
}
