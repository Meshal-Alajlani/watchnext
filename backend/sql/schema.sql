-- WatchNext database schema (MySQL 8 / MariaDB 10.4+).
-- Safe to run again: it only creates tables that do not exist yet and never deletes data.
-- Local: the import script runs this file for you. On a host: create the database in the host's panel,
-- then run this file in phpMyAdmin (Import tab) or run the import script there.

-- One row per signed-in person. Firebase handles passwords and sign-in; we only keep the Firebase user id.
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    firebase_uid  VARCHAR(128) NOT NULL,
    display_name  VARCHAR(100) NULL,
    hide_mature   TINYINT(1)   NOT NULL DEFAULT 0,      -- "Hide 18+" setting (hides R, NC-17, X, TV-MA, 18+)
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_firebase (firebase_uid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every movie (later also TV show) the app knows about.
-- id is the IMDb id for movies (tt0816692). A TV show without an IMDb id can use 'tvmaze:123'.
-- The first group of columns comes from the model's items_seed.csv.
-- The second group is filled from OMDb the first time someone opens the item, then reused (the cache).
CREATE TABLE IF NOT EXISTS items (
    id                  VARCHAR(32)  NOT NULL,
    kind                ENUM('movie', 'tv') NOT NULL DEFAULT 'movie',
    title               VARCHAR(255) NOT NULL,
    year                SMALLINT UNSIGNED NULL,
    genres              VARCHAR(255) NULL,           -- pipe separated: Action|Crime|Drama
    director            VARCHAR(400) NULL,           -- pipe separated when there are several
    series              VARCHAR(255) NULL,           -- e.g. The Dark Knight Trilogy
    popularity          INT UNSIGNED NOT NULL DEFAULT 0,  -- number of ratings in MovieLens
    in_model            TINYINT(1)   NOT NULL DEFAULT 0,  -- 1 when the recommender has neighbours for it

    age_rating          VARCHAR(20)  NULL,           -- OMDb "Rated": PG-13, R, TV-MA ...
    poster_url          VARCHAR(500) NULL,
    plot                TEXT         NULL,
    runtime             VARCHAR(20)  NULL,
    imdb_rating         DECIMAL(3,1) NULL,
    imdb_votes          INT UNSIGNED NULL,           -- how many people that rating is from (scripts/refresh_ratings.php)
    actors              VARCHAR(500) NULL,
    omdb_json           LONGTEXT     NULL,           -- the full OMDb answer, so new fields need no new API calls
    details_fetched_at  TIMESTAMP    NULL,           -- NULL means "not fetched from OMDb yet"

    PRIMARY KEY (id),
    KEY idx_items_title (title, year, in_model, popularity),   -- all that a search sorts by, so it never opens the big rows
    KEY idx_items_popularity (popularity),
    KEY idx_items_rating (imdb_rating)                         -- finds the weak titles (lib/Recommend/WeakTitles.php)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Titles the site never shows (lib/Hidden, scripts/hide_titles.php). A title that isn't in this table is shown.
-- It can hold titles that aren't in items yet, so a search can't bring them in.
CREATE TABLE IF NOT EXISTS hidden_titles (
    item_id  VARCHAR(32)  NOT NULL,
    hidden   TINYINT(1)   NOT NULL,                  -- 0 = checked by hand and shown, whatever the rule says
    PRIMARY KEY (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What makes an item an anime, from the anime model's anime_items.csv (scripts/import_anime.php). All seasons of a
-- show are one item. A film can be both a movie and an anime (Spirited Away), so this is a table of its own.
CREATE TABLE IF NOT EXISTS anime (
    item_id          VARCHAR(32)  NOT NULL,
    format           ENUM('TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL') NOT NULL,
    other_title      VARCHAR(255) NULL,              -- usually the Japanese name, so search finds both
    episodes         SMALLINT UNSIGNED NULL,         -- all seasons together
    genres           VARCHAR(255) NULL,              -- pipe separated
    score            DECIMAL(4,2) NULL,              -- average score out of 10
    popularity       INT UNSIGNED NOT NULL,          -- likes in the anime ratings; 0 = newer than the ratings (scripts/build_new_anime.php)
    popularity_rank  SMALLINT UNSIGNED NOT NULL,     -- 1 = the most liked
    PRIMARY KEY (item_id),
    KEY idx_anime_popularity (popularity),
    CONSTRAINT fk_anime_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What makes an item a TV show (scripts/build_tv.php). A few are in the movie model too, like Band of Brothers.
CREATE TABLE IF NOT EXISTS shows (
    item_id     VARCHAR(32)  NOT NULL,
    genres      VARCHAR(255) NULL,                   -- pipe separated
    popularity  INT UNSIGNED NOT NULL,               -- number of votes on IMDb
    PRIMARY KEY (item_id),
    KEY idx_shows_popularity (popularity),
    CONSTRAINT fk_shows_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Which TVmaze show an anime series or TV show is, and what TVmaze said when we last read it (scripts/refresh_seasons.php).
-- This table and the next were made for anime, hence their names.
CREATE TABLE IF NOT EXISTS anime_airing (
    item_id              VARCHAR(32)  NOT NULL,
    tvmaze_id            INT UNSIGNED NOT NULL,
    ended                TINYINT(1)   NOT NULL DEFAULT 1,   -- 1 = no more seasons are planned
    next_episode_on      DATE         NULL,
    next_episode_season  SMALLINT UNSIGNED NULL,
    episode_minutes      SMALLINT UNSIGNED NULL,            -- one episode on average, with ads (see lib/Airing/ShowLength.php)
    read_at              INT UNSIGNED NOT NULL DEFAULT 0,   -- the show's "last changed" time on TVmaze; 0 = never read
    PRIMARY KEY (item_id),
    CONSTRAINT fk_airing_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every season of those series, past and announced.
CREATE TABLE IF NOT EXISTS anime_seasons (
    item_id    VARCHAR(32)  NOT NULL,
    number     SMALLINT UNSIGNED NOT NULL,
    name       VARCHAR(255) NULL,                    -- e.g. The Final Season
    starts_on  DATE         NULL,                    -- NULL = announced without a date
    ends_on    DATE         NULL,
    episodes   SMALLINT UNSIGNED NOT NULL DEFAULT 0, -- aired so far
    PRIMARY KEY (item_id, number),
    CONSTRAINT fk_seasons_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What IMDb's voters gave each episode (scripts/refresh_episodes.php). One row per season, with IMDb's season numbers.
CREATE TABLE IF NOT EXISTS episode_ratings (
    item_id   VARCHAR(32)  NOT NULL,
    season    SMALLINT UNSIGNED NOT NULL,
    episodes  MEDIUMTEXT   NOT NULL,                 -- [[1,9.2],[2,null]]: episode and rating; null = too few votes
    PRIMARY KEY (item_id, season),
    CONSTRAINT fk_episode_ratings_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Thumbs up (liked = 1) or thumbs down (liked = 0). One answer per person per item; changing it updates rated_at.
-- rated_at lets the recommender count recent likes more.
CREATE TABLE IF NOT EXISTS ratings (
    user_id   INT UNSIGNED NOT NULL,
    item_id   VARCHAR(32)  NOT NULL,
    liked     TINYINT(1)   NOT NULL,
    rated_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),   -- milliseconds: quick clicks keep their order
    PRIMARY KEY (user_id, item_id),
    KEY idx_ratings_item (item_id),
    CONSTRAINT fk_ratings_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ratings_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- "Watch later" list.
CREATE TABLE IF NOT EXISTS watchlist (
    user_id   INT UNSIGNED NOT NULL,
    item_id   VARCHAR(32)  NOT NULL,
    added_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, item_id),
    KEY idx_watchlist_item (item_id),
    CONSTRAINT fk_watchlist_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_watchlist_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The season and episode somebody is on, for shows and anime they started. One more than the last one that is out means
-- they have seen everything so far. updated_at puts the last changed one first in "Continue watching".
CREATE TABLE IF NOT EXISTS season_progress (
    user_id     INT UNSIGNED NOT NULL,
    item_id     VARCHAR(32)  NOT NULL,
    season      SMALLINT UNSIGNED NOT NULL,
    episode     SMALLINT UNSIGNED NULL,          -- NULL = they only said which season
    updated_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (user_id, item_id),
    KEY idx_progress_item (item_id),
    CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_progress_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The trained model and the rules, from item_neighbors.csv. Read only by the app.
-- method says where a row came from:
--   ease            the machine learning model (EASE), top 50 neighbours per movie
--   next_in_series  rule from Wikidata: the next films in the same series (score 1 = the very next one)
--   same_director   rule from Wikidata: other films by the same director, scored by popularity
--   new_films       films the model has never seen, linked to all the others by Wikipedia categories and reader
--                   clicks, with scores on the model's scale (scripts/build_similar.php)
--   anime_ease      the anime model (same method, trained on anime ratings), top 50 neighbours per anime
--   new_anime       anime the anime model has never seen, linked by Wikipedia categories (scripts/build_new_anime.php)
--   new_anime_series  the same story, for those newer anime
--   anime_series    other series and films of the same story, scored by popularity
--   tv_similar      TV shows related to a movie or to another show, from people who liked both and from Wikipedia
--                   (scripts/build_tv.php)
-- A new model or rule later is just a new method value; no table change needed.
CREATE TABLE IF NOT EXISTS item_neighbors (
    item_id      VARCHAR(32) NOT NULL,
    neighbor_id  VARCHAR(32) NOT NULL,
    method       VARCHAR(20) NOT NULL,
    score        FLOAT       NOT NULL,
    PRIMARY KEY (item_id, method, neighbor_id),
    KEY idx_neighbors_neighbor (neighbor_id),
    CONSTRAINT fk_neighbors_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE,
    CONSTRAINT fk_neighbors_neighbor FOREIGN KEY (neighbor_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
