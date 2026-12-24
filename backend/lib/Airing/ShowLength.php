<?php
declare(strict_types=1);

// How long it takes to watch a show. IMDb and TVmaze both know the length of an episode, and each is wrong in its own
// way. IMDb leaves the ads out, but for some short shows it means the whole show: 330 minutes for Chernobyl. TVmaze
// always means one episode, but with the ads of its TV channel. So TVmaze says whether IMDb's can be right.
// This is the only place that knows about that.
final class ShowLength
{
    /** SQL on `items i` and `anime_airing t`: the minutes of one episode. Null when nobody knows for sure. */
    public const EPISODE = 'IF(i.runtime + 0 BETWEEN 0.5 * t.episode_minutes AND 1.25 * t.episode_minutes, i.runtime + 0, t.episode_minutes)';

    /** SQL on the same tables: the minutes of all episodes that are out. */
    public const ALL = '(SELECT SUM(n.episodes) FROM anime_seasons n WHERE n.item_id = i.id) * ' . self::EPISODE;
}
