# CineCompass: System Design

## 1. What it is
- A movie discovery and recommendation website (TV shows planned later).
- University course project (KAU, CPIT-405 Web Development). Non-commercial, no ads, no payments, built by one student.
- The user gives thumbs up or thumbs down on movies. The site recommends movies with a self-built machine learning model plus simple rules (next film in a series, more films from the same director).

## 2. Constraints
- Course stack: React (Vite), React Router, Context and hooks, fetch, Firebase Authentication, PHP with MySQL as the backend.
- Must use at least one real third-party external API.
- Free hosting only. Frontend on GitHub Pages (static files only), backend on a free PHP and MySQL host (alwaysdata free plan or a university server). Local development uses XAMPP (PHP 8.4, MariaDB 10.11).
- Deliverables: proposal, paper prototype, report, a 5 to 10 minute video, and a live demo. The project will also be shown on GitHub and a CV.

## 3. Architecture

```
 OFFLINE (done once, in Google Colab)
 MovieLens 32M ratings ──► EASE model (top 50 similar movies per movie)
 Wikidata (CC0)        ──► rules: next_in_series, same_director
                            │
                            ▼
              items_seed.csv + item_neighbors.csv
                            │  import_data.php
                            ▼
 ONLINE
 ┌──────────────────────┐   ID token   ┌───────────────────────────────┐
 │ React SPA            │─────────────►│ PHP REST API (PDO)            │
 │ GitHub Pages         │◄─────────────│ free PHP host / XAMPP locally │
 │ Firebase Auth login  │     JSON     │                               │
 └──────────────────────┘              │  ├─ MySQL / MariaDB           │
                                       │  └─ Catalog provider ──► OMDb │
                                       │       (answers cached in      │
                                       │        MySQL, fetched once)   │
                                       └───────────────────────────────┘
```

- The browser never calls the movie data API directly. The PHP backend calls it, so the API key stays secret and every answer is cached in MySQL.
- The model is not run at request time. Its output is a lookup table (`item_neighbors`), and recommendations are one SQL query.

## 4. Data sources
| Source | Used for | Terms |
|---|---|---|
| MovieLens 32M (GroupLens) | Training the model, popularity counts | Research and non-commercial use, with citation |
| Wikidata | Director, film series, sequel order, list of new films | CC0 (public domain) |
| Wikipedia categories | What a new film is about | CC BY-SA |
| Wikipedia articles | What a film or show is about, from the words that are used | CC BY-SA |
| Wikipedia clickstream | Which films readers open together | CC0 (public domain) |
| User Animelist Dataset (Ramazan Turan, Kaggle) | Training the anime model, titles and scores | CC BY-NC 4.0 |
| anime-lists (Fribb) | Matching MyAnimeList ids to IMDb ids | Public GitHub project, credited |
| IMDb ratings file | The rating of every title, once a day, so ratings don't wait for OMDb's 1,000 calls a day | Free for personal use, credited |
| Amazon Reviews 2023 (McAuley Lab, UC San Diego) | Which shows were liked by the people who liked a movie. Only counts are kept | Public research data, credited |
| TVmaze API | The list of TV shows, seasons and episode dates, new anime series, spare posters and summaries | CC BY-SA, credited with a link |
| OMDb API (current choice) | Poster, plot, age rating (PG-13, R), runtime, director, writer, actors, IMDb rating | Free key, 1,000 requests a day |
| IMDb Parents Guide | Link only (no data copied) | Link |

## 5. Machine learning model
- Collaborative filtering on implicit feedback: a rating of 3.5 or more counts as "liked".
- Algorithm: EASE (Embarrassingly Shallow Autoencoder). It learns an item-to-item weight matrix B = −P / diag(P), where P = (XᵀX + λI)⁻¹ and the diagonal of B is set to 0. λ is tuned on a validation set.
- Compared against item-kNN (cosine similarity), a popularity baseline and TruncatedSVD. EASE scored best on the offline test.
- Offline test: users split into train, validation and test groups. Each test user's ratings are split by time: the first 80% are the profile and the last 20% are hidden. Measures are hit rate, precision, recall and NDCG at 10, plus coverage, with bootstrap 95% confidence intervals.
- Output: top 50 neighbours per movie for 4,428 movies (221,400 rows), plus 1,127 series rows and 21,534 director rows.
- At runtime, recent likes count more: the newest like has weight 1, then each older like is multiplied by 0.9 (tuned on validation).

### Films newer than the model
- The model only knows films rated in MovieLens. `build_similar.php` adds well-known newer films (on Wikipedia in 12 or more languages) and links them without training.
- Two sources: Wikipedia categories, where a rare shared category counts more than a common one (TF-IDF, cosine similarity), and Wikipedia's monthly clickstream, which counts how often readers go from one film's page to another's.
- `SimilarityMixer` ranks the films similar to each film. `NewFilmLinks` then gives a new film the score the model gives its own pick at the same place, times a trust factor. So new and old films can be added up together, and the model's rows stay as they are.
- Blending the sources into the model's own scores was tried first and dropped: it made the picks for real users worse.
- Test: 300 films the model knows were treated as new, twice with different films. 34% of their top 10 matched the model's own neighbours (2.3% for the 10 most famous films), and 93% of them had at least one match.
- With new films added, a hidden like of a real user was in the top 10 21.7% of the time, against 24.3% for the model alone (267 likes). Nobody had liked a new film yet, so in this test a new film can only take an old one's place. `TRUST` in `build_similar.php` sets how strongly new films are shown.
- To turn it off, remove `new_films` from `similar_methods` in `config.php`.

### The anime model
- The same algorithm (EASE), trained on its own data: about 187,000 people and 3,364 series and films. A score of 7 or more counts as "liked" (it beat "8 or more" and "the person's own average or more" on the validation set). Lambda is 1,000. Notebook: `colab/Anime_Model.ipynb`.
- MyAnimeList lists every season separately. Seasons are joined into one title through their IMDb id, so Attack on Titan is one show with 92 episodes and not 8 entries.
- Offline test, 10 picks per person, sequels not counted: hit rate 78.0% for EASE, 67.8% for item-kNN and 57.9% for the most popular anime. EASE beats popularity by 20.1 points (95% interval 18.8 to 21.3).
- Output: 50 neighbours per title (168,200 rows, method `anime_ease`) and 3,696 links between parts of the same story (`anime_series`).
- The data ends in September 2025. `build_new_anime.php` adds newer series and films and links them by their Wikipedia categories. In a test on 300 known anime, 19% of its top 10 were also in the model's own list, against 11% for simply the most popular anime. So these picks are rougher than the model's, and they have their own row.
- To take the whole section out: `php scripts/import_anime.php --remove`. The movie side is not affected.

### TV shows
- MovieLens has films only, so the movie model can't recommend shows. The TV section has no model. Each movie and each show has one finished list of 40 shows (method `tv_similar`), made by `build_tv.php` once a week.
- About 5,750 shows: on TVmaze, 3,000 or more votes on IMDb, and not an anime.
- **Who liked both.** `tools/tv_viewers` counts in public Amazon reviews how many people liked a movie and a show, compared with how popular both are. It runs once, on a server, and leaves one file (`tv_viewers.csv`).
- **New shows borrow.** The reviews end in September 2023. A newer show gets the viewers of the 30 known shows it is most like (`ShowLikeness`: the words of their Wikipedia articles, Wikipedia subjects, what readers open together, genres, years, language and country). The more viewers a show has of its own, the less it borrows. New films borrow in the same way from the films they are linked to.
- **What it is about counts too.** `ArticleSource` compares the Wikipedia articles of films and shows, plus the shows' TVmaze descriptions, and a rare word they share ("profiler") says more than a common one ("detective"). A match also counts more when it is one of the few close ones a show has. That is how Mindhunter and Manhunt find each other, although nobody reviewed Mindhunter on Amazon. Tuned and checked with lists of what fans of 39 shows and 20 films would expect: about a third of those titles are now in the first 14, up from a fifth.
- **Spin-offs.** Shows that readers of a film's Wikipedia page go on to come first: The Batman leads to The Penguin, Dune to Dune: Prophecy.
- **Fitting.** A show of the same genres counts up to 3 times as much, and one from the same years up to 1.5 times. Without that, every list had the same few shows that everybody likes.
- **Fair to all.** Amazon's own shows are far too common in Amazon's reviews. A show with many more likes than its IMDb votes suggest counts less.
- The other way round is on purpose: movies you like fill the TV page at first, but shows you like never change your movie picks.
- `ShowMatcher` puts the lists together. Each other job has its own class, with its weights as named constants: `Audience` (how big a show's audience is and how far its reviews can be trusted), `BorrowedViewers` (who borrows from whom), `ShowLikeness` (what a show is about) and `ScoreList` (adding up and sorting lists).
- Wikipedia: `WikipediaPages` asks and `PageCache` remembers, for both `WikipediaCategories` and `WikipediaArticles`. `ArticleText` picks the useful parts of an article.
- To take the section out: `php scripts/build_tv.php --remove`.

## 6. Recommendation rows on the home page
- "Picked for you": weighted sum of neighbour scores over all liked movies (shown at 5 or more likes).
- "New releases for you": recent films from the `new_films` links, best match first (`NewReleaseRecommender` keeps only the recent films of another recommender). In the first half of a year it includes last year's films.
- "More like X": neighbours of one liked movie (used when the user has 1 to 4 likes).
- "Because you liked X": neighbours of a recent like.
- "Continue the series": next film in a series the user started.
- Shows and anime rated 6.5 or less on IMDb are never suggested: not in the rows, "See all", the popular lists or a title's page. Search still finds them. `WeakTitles` holds the limit, and `WellRatedRecommender` applies it to any recommender. Movies have no limit; to give them one, wrap their recommenders in `Sections::movies()` too.
- Hidden titles are never shown at all. `CachedCatalog` is the only way to a title, so it stops them there, and the recommenders and popular lists skip them so no row gets shorter. Three classes with one job each: `HiddenTopics` is the rule (words in the title and the story, genres, and Wikipedia categories for new titles), `hidden_titles.csv` holds the 656 decisions made by hand, and `HiddenTitles` reads and changes the table. `hide_titles.php` brings them together every day. A title that comes in through a search is checked when OMDb sends its story. Wikipedia's "LGBTQ-related" categories alone don't work as a rule: they also hold shows with one side character, like The Wire.
- "More from <director>": other films by the same director.
- "Popular": for new users with no likes.
- Rows on the anime page: "More from the stories you love", "Picked for you", "Because you liked X", "Anime films for you", "New anime for you" (this year's), "Short series for you" (2 to 13 episodes), "Hidden gems for you" and "Popular with anime fans". "New seasons of anime you like" is different from all other rows: it shows the liked shows themselves (`NewSeasonRecommender`).
- Rows on the TV page: "Picked for you", up to four rows "Because you liked X and Y", new seasons of shows you like, new shows, short series, and "Popular shows". `TasteGroups` puts likes together that lead to the same shows, so each row is about one taste.
- "Finish it this weekend", on both of those pages: the user's picks that are rated 8 or more by at least 25,000 people (5,000 for anime) and take 2 to 8 hours. `WeekendShows` says what fits, and `ShowLength` how long a show takes. IMDb and TVmaze both give an episode's length, and each is wrong in its own way: IMDb sometimes gives the whole show's (330 minutes for Chernobyl), TVmaze counts the ads. So IMDb's is used when it's close to TVmaze's, and TVmaze's otherwise.
- On the TV page your own liked shows come first, then the movies you liked. An older like counts less, so the movies fade as you like more shows (`Taste`).
- Each page is a `Section`: which likes count, which titles belong to it, its genres, its `RowRule` objects and the order of the rows. `HomeFeed` builds any section, and `Sections` is the one place that defines them.
- Movies already rated (liked or disliked) are never recommended. With Hide 18+ on, movies rated R, NC-17 and TV-MA are left out everywhere.

## 7. Database (MySQL, built and loaded)
- `users`: Firebase user id, display name, hide_mature setting.
- `items`: IMDb id, kind (movie or tv), title, year, genres, director, series, popularity, plus cached metadata (age_rating, poster_url, plot, runtime, imdb_rating, imdb_votes, actors, full JSON, fetched time).
- `ratings`: user, item, liked (1 or 0), rated_at.
- `watchlist`: user, item, added_at.
- `season_progress`: user, item, the season and episode they are on, updated_at. The episode is empty when they only said the season. Somebody who has seen everything is on the season after the last one, or on the next episode when the season is still running. So whatever comes out next puts the show back in "Continue watching", and nothing has to be updated for it.
- `item_neighbors`: item, neighbour, method (ease, new_films, next_in_series, same_director, anime_ease, anime_series, new_anime, new_anime_series, tv_similar), score.
- `shows`: one row per TV show: genres and number of IMDb votes.
- `anime_airing`: which TVmaze show an anime series or TV show is, whether it has ended, its next episode, how long one takes, and when we last read it.
- `anime_seasons`: every season of those series with its first and last day. Seasons announced without a date have none.
- `hidden_titles`: titles the site never shows, or (hidden = 0) that were checked by hand and stay. A title without a row is shown.
- `episode_ratings`: what IMDb's voters gave each episode, one row per season. `refresh_episodes.php` fills it every day from two files IMDb publishes: `ImdbEpisodes` says which episodes a series has, `ImdbRatings` what they got, `RatedSeasons` puts them together, and `EpisodeRatings` stores them.
- `anime`: one row per anime title: format, other title, episodes, genres, score, popularity and rank. A film can be in both sections, like Spirited Away.

## 8. REST API (built, PHP 8.4, no framework)
Open to everyone (signed-in users also get their thumbs and watchlist state on each movie):
- `GET /search?q=` searches the local catalog first, then OMDb search.
- `GET /popular?section=&genre=&limit=&offset=` returns the most rated movies (used for "pick movies you like").
- `GET /items/{imdbId}` returns details plus related rows: earlier and next in series, same director, more like this (model). Anime also get the same story and similar anime. `similarLikes` names up to two titles the user liked, but only from the 8 closest of the same kind: further away, the links say little (The Skeleton Key would be "similar to" The Shawshank Redemption).

Sign-in required (Firebase ID token in `Authorization: Bearer`, verified in PHP against Google's public keys):
- `GET /me`, `PATCH /me` (`hideMature`, `displayName`), `DELETE /me`.
- `GET /me/recommendations?section=` returns the rows of the home page (`movies`, the default), the TV page (`tv`) or the anime page (`anime`).
- `GET /me/picks?section=&offset=&limit=` returns all of the model's picks, best match first ("See all picks").
- `GET /me/upcoming` returns what's next for the liked, saved and started titles, soonest first.
- `GET /me/watching` returns the started shows and anime with something left to watch. `PUT /me/progress/{id}` and `DELETE /me/progress/{id}` change the season and episode.
- `GET /me/ratings`, `PUT /me/ratings/{id}` with `{"liked": true|false}`, `DELETE /me/ratings/{id}`.
- `GET /me/watchlist`, `PUT /me/watchlist/{id}`, `DELETE /me/watchlist/{id}`. Each saved title says its section, and like every card its IMDb rating. The list comes in one answer (up to 5,000 titles, about 200 KB), so the tabs and the sorting work without asking again.

Movie details are fetched from OMDb in parallel (curl_multi) once per movie, then served from MySQL. Only movies that somebody waits for are asked about again, once a week, until they are out (`scripts/refresh_releases.php`).
A script pre-fills the cache within the 1,000 calls a day limit: first what is on people's pages, then the rest. Weak shows and anime come last.
Stories: OMDb gives IMDb's own short story. It cuts the longer ones in the middle of a word, so `OmdbProvider` ends those at their last whole sentence, or asks for the long version when there is none. Until OMDb was asked about a title, `ShortStory` shows the first sentences (up to 240 letters) of the one from TVmaze or Wikipedia. The database keeps the whole text.

## 9. Design patterns (for easy future changes)
- Adapter: one `CatalogProvider` interface with `details()` and `search()`. `OmdbProvider` today. A `TmdbProvider` or `TvmazeProvider` would be one new class with no changes elsewhere.
- Decorator (backend): `CachedCatalog` wraps any provider and stores answers in MySQL.
- Decorator (recommendations): `NewReleaseRecommender` wraps any `Recommender` and keeps only recent films.
- Decorator (recommendations): `WellRatedRecommender` wraps any `Recommender` and leaves out the weak titles.
- Decorator (recommendations): `FilteredRecommender` wraps any `Recommender` and keeps one kind of title, such as anime films or short series.
- Observer (frontend): `LibraryStore` holds likes and the watchlist, and each card listens to its own title only. A like redraws one card and not the page. `LibraryActions` makes the changes: screen first, then the server, back again if it fails, and Undo.
- One place for every message (frontend): `LibraryActions` decides what a change says and how to take it back, `ToastProvider` shows one message at a time, `ToastMessage` times it, and `useUndoKey` gives Ctrl + Z to the same Undo. The message comes with the change, not after the server's answer.
- One job per file (search): `SearchPage` only reads the address and picks one of three: `SearchStart` (last searches and genres), `SearchResults` or `GenreTitles`. `domain/searchFilters.js` has the sorting and the filters, `RecentSearches` keeps the last searches on the device, and `PagedGrid` draws any list the API gives page by page (genres and "See all").
- One rule for leaving a list (frontend): `useKeep` keeps the titles that still belong in one, and a changed title a moment longer, so the button is seen to answer. The rows, the watchlist, the ratings and "Continue watching" only say what belongs.
- One job per class (watchlist): `Watchlist` reads and writes the table, `TitleSections` decides which section a title belongs to, `domain/watchlist.js` has the tabs and the sorting, and `GrowingGrid` draws a long list in parts.
- One job per class (where you stopped): `SeasonProgress` reads and writes the table, `ContinueWatching` decides what is unfinished, `KnownTitles` says what isn't a suggestion anymore, `domain/progress.js` has the choices and the texts, and `components/progress/` draws them: `PlacePicker` opens the panel, `PlaceChoices` has the seasons and buttons, `EpisodeGrid` the episodes, and `NextEpisodeButton` goes on. The title's page (`WhereYouStopped`) and the card (`WatchingCard`) use the same parts. `SaveQueue` sends the changes of one title in the order they were made, so quick taps can't arrive the wrong way round. "Continue watching" has its own request, so it can be up to date after going back while the rest of the page stays as it was.
- One job per file (Pick for tonight): `domain/tonight.js` has the rules (what can come up, how often, in what order) as pure functions, `hooks/useTonight.js` gets the titles and remembers which ones were shown, `TonightPage` has the choices and `TonightCard` shows one title. The server has nothing for it: it uses the watchlist, the picks and the title details that were already there.
- Strategy (Coming up): each `UpcomingSource` knows one kind of date: `SeasonDates` for shows and anime, `MovieDates` for movies. `UpcomingList` puts them in one list without knowing which ones there are, and `FollowedTitles` says which titles count. Another kind of date is one new class, added in `public/index.php`. On the website, `domain/upcoming.js` has the grouping and the texts, `domain/dates.js` reads the days (`domain/seasons.js` uses it too), and `UpcomingPage` and `UpcomingCard` draw them.
- One job per class (best episodes): `BestEpisodes` decides which ones stand out, `domain/bestEpisodes.js` counts how far the next one is from the user's place, and `NextBest` shows it on the card and on the title's page. The counting is on the website, so it's right at once after "Next episode".
- Factory: `Sections` builds the movie, the TV and the anime section. A new section is one new method there and one entry in `domain/sections.js`.
- Strategy: `RowRule` (`PersonalRow`, `BecauseRows`, `TasteRows`, `DirectorRows`, `PopularRow`), the `Recommender` interface (`NeighborRecommender` for the model and the rules, `PopularityRecommender`), and `SimilaritySource` (`CategorySource`, `ClickSource`, `ArticleSource`) for what belongs together without anyone's ratings. `ShowLikeness` and `SimilarityMixer` only know the interface, so a source can be swapped.
- Program to an interface: React pages use `AuthService` and `MovieApi`, never Firebase or `fetch` directly. `createServices.js` is the one composition root, and the services reach pages through React context (dependency injection).
- One shared item shape in React, so movies and TV shows use the same components.

### Going back and speed
- Every question to the API has a name in `queries.js`. `QueryCache` keeps the answers under that name, so two pages that need the same thing ask once. It doesn't know about pages or React.
- `PageMemory` remembers how each page was left: how far down, how far each row was moved, which top pick was shown. The place in the browser's history is the key, so it's right when the same page was opened twice. It's saved in the tab's storage when the tab goes to the background, because phones close tabs there.
- A tab of the phone's tab bar is one place, whenever it's opened (`usePlace`, `domain/tabs.js`), so it's there as it was left. `TabBar` also remembers each tab's last address, like a search, and every address is a place of its own. `useLitTab` says which tab to light up on a page inside. The next user on the same phone starts with fresh tabs.
- Opening a title: `useOpenTitle` sends the card along and asks for the rest on the tap, before the page is drawn. So the page is there at once, and the answer comes while the poster is still moving. `OpeningPoster` does that with React's `<ViewTransition>`: the card's poster and the page's have the same name. Only the opened card has the name. Going back has no animation, because an iPhone's swipe brings its own. Browsers without view transitions just open the page. Because the page is there so fast, `useNoDoubleTap` ignores the second tap of a double one, which would land on its buttons.
- Going back shows the kept answer, whatever its age, so the page is as long as it was and `usePageScroll` can return to the same spot. If the page is still too short, `returnTo` waits until it's long enough. Only real scrolling stops it, not a touch.
- A new visit to a page uses an answer for five minutes. Rating or saving something makes the picks, the ratings and the watchlist old.
- `DeviceMemory` keeps the last picks, the last searches and who was signed in for the next visit, so the site opens with something to look at while the sign-in is checked. Signing out empties it. The server still checks every request.
- The API sends each answer compressed and in one piece with its length (`Http::json`). In two pieces, the second one costs another trip to the visitor.
- A title that has a poster and a plot is answered right away. OMDb is asked after the answer was sent (`CachedCatalog::fetchPostponed`), for the next visit.
- Google's sign-in window is only prepared on the sign-in page. On phones it used to hold up the first request of every visit.

### Themes

The user picks a look on the Profile page. It stays on that device (`DeviceChoice`, in localStorage).

- `themes/themes.js` is the list. A new theme is one entry there and one folder. No page or component changes.
- `ThemeSwitch` puts a theme on and takes it off. It loads the theme's code and styles only when it's chosen, so the original look downloads nothing extra. If a theme can't be loaded, the site opens in the original look.
- Themes style the app through its class names (`MovieCard__card`), which `classNames.js` keeps readable and unique.
- A theme hears what the user does through `Moments` (Observer): the library says "changed", the theme plays its effect. The library doesn't know that themes exist.
- Everything a theme starts returns a function that ends it. So switching leaves nothing behind.
- `themes/pixel/` is what the pixel art themes share: painting, letters, short effects, frames, icons, and the styles of every button and card. A theme fills in its own colors and drawings through CSS variables (`--px-...`), and says what happens after each answer with `answerChanges(moments, moves)`.
- `themes/drivein/` is Hill Drive-In: `landscape/` (the scene), `details/` (small drawings inside the page), `moves/` (effects), `styles/`. To see another time of day, add `?hour=18` to the address.
- `themes/castle/` is Dracula's Castle: `scene/` (the sky, the moon and the walk from one place to the next), `places/` (what each page shows of the castle), `drawing/` (light, stones, wood, flames and the clock, shared by the places), `rooms/` (what's between the rows and at the end of the page), `light/` (the candle in the visitor's hand), `moves/` (the Count's powers), `details/`, `styles/`. `Visitor` knows where the light is and tells whoever lives in the dark (Observer). The moon has the phase of the real one. To see another phase, add `?moon=0.45` to the address.
- Each page of the castle is another place (Strategy). The list in `castle/index.js` says which page shows which one: Home Dracula's own room, TV shows the gate, Anime the roof, Search the library, Watchlist the cellar. All other pages show the castle from outside (`front`), and so does Home for a guest: he stands on its wall, or on the tower that holds the card of Tonight and of the sign-in. A place decides where things go (`plan`), paints them (`paintFar`, `paintNear`) and starts what moves there (`live`). `CastleScene` doesn't know any place by name, so a new one is a folder and one line in the list. A place with a `name` can bring its own styles, for example more height at the top of the page: the name is in `data-place` on the page while it shows.
- The places show the user's own numbers: a lantern for each show being watched, a lit window for each liked anime, a bottle for each saved title. They ask the server for nothing extra. The windows come from `Tally` (Observer), which the profile tells its numbers. The lanterns and bottles are counted on the page itself.
- The rest of the page belongs to the place too. `between` is what lies between two rows (Strategy, `rooms/between.js`): the hallway with a shadow in its windows (Home), the vault of the crypt with bats, the fence with lanterns, or the next roof with gargoyles. `rooms/sleepers.js` wakes whoever sleeps there when the light comes near. `wall` is what the candle shows behind the page (`light/walls/`): wood panels, bricks, the outer wall, slates, books or bottles. `withHidden` (Decorator) hides a few small pictures in any of them.
- `CountsHours` knows whether the Count is up (from 18:00 to 5:00, or because somebody woke him) and tells whoever follows it (Observer): his room on Home, the wall where he stands on the other pages, and the coffin at the end of the page. To see another hour, add `?hour=21` to the address. `rooms/crypt/` is that coffin: `Coffin` keeps what it says and how far it's open, and `FilmShelf` takes a title out of it. That title is one of those on the page, so it asks the server for nothing.
- There are three Dracula looks on one base. `castleWith({ walk, dress, opening })` in `castle/castle.js` builds one: `Walk` says which page shows which place, `Dress` holds the colors of boards, buttons and floors, and `opening` is what happens while a title opens (Dracula's Moon has none). The candle, the Count's powers, the crypt and the styles are shared.
- `castle/opening/` is what Dracula does while a title opens. A power (Strategy, `powers/`) only knows a `Stage` and the time: with Gaze everything goes dark and his eyes follow the poster, with Drain the poster drinks the color of the page through its veins. `order.js` says how often each one comes. `LiveOpening` plays a power over the real page, on top of the browser's view transition, and `Preview` plays the same powers in the small picture on the Profile page. Any press, key or scroll ends it at once (`hurry.js`). It asks the server for nothing, and it's off for people who asked their device for less motion.
- The app only says that a title is opening (`Moments`: 'open' at the press, 'opened' when both pages are there). `Speed` (Observer) keeps how long it takes: fast, normal or slow. The Profile page shows that setting only for a look that says `hasSpeed`.
- `castle/dracula/` is Dracula himself, in his room and on the wall of the castle and on the stair of Halls and Moon. He has states (State pattern): `Dracula` is always in exactly one of `states/` and lets it do the work, and only that state says what comes next. A room tells him what happened (`events.js`), for example that he was touched. `Move` is one animation, `Flock` the bats from his cape, `Heartbeat` draws him again exactly when something about him changes, and stops while nobody sees him. `summon.js` puts him together, so a new state is one file there and one line in it. His shadow in the room is put together from the same parts, with one other state (`ShyMove`) and black pictures (`art/shadowsOf.js`). Rooms use only `inviteDracula` and `inviteHisShadow`. He is always shown at the same size (`size.js`): the place has to be big enough for him. His design and moves are in `docs/dracula-design.md`.
- `themes/halls/` is Dracula's Halls, the inside of the castle. `hall/` is what every room has in common (`roomWith` paints the walls and candles, a room adds its one big thing), `rooms/` has a folder per page: Home the great stair, TV shows the clocks, Anime the shadow theatre, Search the maps, Watchlist the treasury, Ratings the portraits, Coming up the bells, Tonight the dining table, and a door for all others. The mirror on the stair shows Alucard, who is the Count turned around, like his name.
- `themes/moon/` is Dracula's Moon, both at once. `outside/` paints the castle's wall, `beam/` the moonlight on it. `seenThrough(place, beam)` (Decorator) takes any place of the other two looks and shows it only where the moon shines, so this look has no rooms of its own. `Beam` is one light for the whole visit: on another page it glides on from where it was.
- `themes/rental/` is Night Rental, a video shop on a rainy night: `shop/` (the room, its window and lamps), `details/` (the shelves and the punched card of a season), `moves/` (stamp, ticket, tapes that fall behind the shelf, lamps that can be switched off), `styles/`.
- `themes/booth/` is Projection Booth, a dark cinema: `hall/` (screen, projector, curtains and seats), `details/` (the stage of the top pick and the film strip of a season), `moves/` (the beam, the closing iris, the cut picture, the curtain), `styles/`.
- `rental/shop/plan.js` and `booth/hall/plan.js` only decide where things go, from the measured page. The painters next to them only draw. So a new kind of page needs one more case in the plan.
- In a theme's styles, write `border-image-source: none`, not `border-image: none`: the build tool shortens the second one to nothing.

## 10. Status (December 2026)
- Done: data pipeline and EASE model in Colab, PHP REST API with MySQL on alwaysdata (https://watchnext.alwaysdata.net), Firebase Authentication (email and Google), React frontend on GitHub Pages (https://meshal-alajlani.github.io/watchnext/).
- Layout: `--columns` in `tokens.css` is the only place that decides how many posters fit. Rows, grids and wide cards all use it, so every page has the same left and right edges. A row with too few movies to fill the page uses wide cards (`WideCard`). `WideCard` and `WatchingCard` share one frame (`WideCardFrame`).
- Panels: `BottomSheet` slides up from the bottom of a phone. With `anchored` it's a small menu beside its button on a wide screen, placed with CSS only. It opens below, above or beside the button, wherever there is room. A swipe down (`useSwipeDown`), Cancel, Escape or a tap beside it closes it, and it slides away before it's gone.
- Moving things: a card that leaves a row or a grid lets the others slide into its place (`useSlideIntoPlace`), and the row itself stays where the user left it (`useStillRow`), so a card that comes back with Undo is in sight. Everything that moves is off when the device asks for reduced motion.
- Features: personal home rows and a top-picks carousel, "See all picks", search with sort and decade filters (kept in the address) and a page for every genre, movie pages with series, director and model rows, likes, dislikes and watchlist, a profile page.
- Hide 18+ setting on the profile page, saved in MySQL: hides movies rated R, NC-17 and TV-MA everywhere.

## 11. Decision: which movie metadata API? (chose OMDb)

The project uses **OMDb**. TMDB was ruled out because of the terms quoted below. The original comparison follows.

**Option A: OMDb**
- Gives poster, plot, age rating, runtime, director, writer, actors (names only), IMDb rating.
- 1,000 requests a day on the free key. Each movie is fetched once and cached, so 4,428 movies need about 5 days in total.
- No terms about AI or machine learning found.

**Option B: TMDB**
- Richer: full cast and crew with photos, high-resolution posters and backdrops, trailers, much higher rate limits. The MovieLens data already includes TMDB ids for each movie.
- Free for non-commercial use, with the TMDB logo and a notice as attribution.
- Concern: the TMDB API Terms of Use (last updated 20 October 2023, https://www.themoviedb.org/api-terms-of-use) say in section 1.C (Restrictions) that the APIs and content may not be used "in connection with, including for training, a machine learning ... based Application". Section 2.A also lists use with AI or machine learning based query systems as commercial use, which needs a written agreement.
- In this project TMDB data would only be displayed (posters, plot, crew). It would never be used to train or run the model, which uses MovieLens only. The question is whether showing TMDB data in an app that also has an ML recommender counts as "in connection with" an ML based application.

**Question for the reviewer:** read sections 1.C and 2.A of the TMDB terms in full at the link above. Is using TMDB for display only, in this non-commercial student app, allowed? Should the project use OMDb, TMDB, or ask TMDB for written permission?
