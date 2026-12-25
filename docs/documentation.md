# WatchNext: Documentation

Installation, user guide, API reference and architecture for WatchNext, the CPIT-405 project.

- Live demo: https://meshal-alajlani.github.io/watchnext/
- Live API: https://watchnext.alwaysdata.net

## Contents
1. [What's in the project](#1-whats-in-the-project)
2. [Run the website](#2-run-the-website)
3. [Run your own backend (optional)](#3-run-your-own-backend-optional)
4. [Deploy](#4-deploy)
5. [User guide](#5-user-guide)
6. [API reference](#6-api-reference)
7. [Architecture](#7-architecture)
8. [Security](#8-security)
9. [Testing checklist](#9-testing-checklist)
10. [Troubleshooting](#10-troubleshooting)

## 1. What's in the project

| Folder | Contents |
|---|---|
| `frontend/` | The React website (Vite) |
| `frontend/src/services/` | Sign-in and movie data behind interfaces (`AuthService`, `MovieApi`), and the composition root `createServices.js` |
| `frontend/src/context/` | App-wide state: services, auth, profile, likes and watchlist ("library"), toasts |
| `frontend/src/components/` | Reusable UI: `ui/` (buttons, widgets, toggles…), `movie/` (cards, rows, posters), `layout/` (nav bar, tab bar) |
| `frontend/src/pages/` | One file per page, each with its own CSS Module |
| `frontend/src/domain/` | Small pure helpers: formatting, genres, search filters |
| `frontend/src/styles/` | `tokens.css` (all colors, sizes and fonts) and `global.css` |
| `backend/public/` | The API's entry point (`index.php`) and `.htaccess` |
| `backend/lib/` | PHP classes: router, controllers, catalog (OMDb plus cache), recommenders, Firebase token check |
| `backend/sql/schema.sql` | Database tables |
| `backend/scripts/` | Command-line tools: data import, anime import, TV shows, OMDb cache prefill |
| `tools/tv_viewers/` | Counts in public Amazon reviews which TV shows go with which movies (run once) |
| `colab/` | The Google Colab notebooks that train the movie model and the anime model |
| `docs/` | This documentation, the system design and the presentation script |

## 2. Run the website

**You need:** Node.js 22 or newer (https://nodejs.org).

```bash
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173**.

- The website talks to the live API (`frontend/.env`, `VITE_API_URL`), so it works with real movies and real accounts right away.
- **Keep port 5173.** The API only accepts browser requests from `http://localhost:5173` and the live site (CORS allowlist).
- Sign-in uses the project's Firebase app (`frontend/src/firebaseConfig.js`). These values are public identifiers, not secrets.

| Command (in `frontend`) | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Production build into `frontend/dist` (served from `/watchnext/`) |
| `npm run lint` | ESLint |

**Hide 18+.** One switch on the profile page hides movies, shows and anime rated R, NC-17, X, TV-MA and 18+ from the home page, movie pages, genres and search. The setting is saved in MySQL (`users.hide_mature`), so it follows the user to every device.

## 3. Run your own backend (optional)

The live API already serves the website. Do this only to run everything on your own computer.

**You need:** PHP 8.4 with the `pdo_mysql`, `curl` and `openssl` extensions; MySQL 8 or MariaDB 10.4+; Apache with `mod_rewrite` (XAMPP works).

1. Copy `backend/config.example.php` to `backend/config.php` and fill it in:
   - `db_*`: your database connection
   - `omdb_key`: a free key from https://www.omdbapi.com/apikey.aspx
   - `firebase_project_id`: from your Firebase project settings
   - `allowed_origins`: keep `http://localhost:5173`
2. Make the model's data files with the Colab notebook (`colab/`). It downloads MovieLens 32M and Wikidata, trains the model and exports `items_seed.csv` and `item_neighbors.csv`. They aren't included here, because the MovieLens license doesn't allow sharing the data.
3. Create the database and load the data:
   ```bash
   php backend/scripts/import_data.php --data=<folder with the two CSV files>
   ```
4. Point a web server at `backend/public` (for XAMPP: a link from `htdocs/watchnext-api` to that folder).
5. Optional: pre-fill the OMDb cache, about 800 movies a day within the free limit of 1,000 calls:
   ```bash
   php backend/scripts/prefetch_details.php --limit=800
   ```
6. Optional: recommend films newer than the model (needs Linux with `curl`, `gzip` and `grep`; the first run takes about an hour, because Wikipedia limits how fast it can be read):
   ```bash
   php backend/scripts/build_similar.php --since=2019
   ```
   Then set `'similar_methods' => ['ease', 'new_films']` in `config.php`. `daily.php` runs it again once a month. To go back to the model alone, set `['ease']`.
7. Optional: add the anime section. Run `colab/Anime_Model.ipynb`, which makes `anime_items.csv` and `anime_neighbors.csv`, then load them:
   ```bash
   php backend/scripts/import_anime.php --data=<folder with the two CSV files>
   ```
   `--remove` takes the section out again. Without it the site works, and the Anime page is empty.
   Then add anime newer than the model, and the seasons of every series (the first time takes about an hour, because Wikipedia and TVmaze limit how fast they can be read):
   ```bash
   php backend/scripts/build_new_anime.php
   php backend/scripts/refresh_seasons.php
   ```
8. Optional: add the TV section. Count once who liked what (about half an hour, on a server or in Colab), then build it:
   ```bash
   php tools/tv_viewers/films.php > films.csv
   python tools/tv_viewers/run.py --films films.csv --work <empty folder>
   ```
   Copy `tv_viewers.csv` from that folder to `backend/data/`, and run (the first time takes about an hour):
   ```bash
   php backend/scripts/build_tv.php
   php backend/scripts/refresh_seasons.php
   ```
   `build_tv.php --remove` takes the section out again. Without it the site works, and the TV page is empty.
9. In `frontend/.env`, set `VITE_API_URL` to your API's address.

## 4. Deploy

- **Website (GitHub Pages):** build in `frontend` (`npm run build`), copy `dist/index.html` to `dist/404.html` (so links like `/movie/…` work), add an empty `dist/.nojekyll`, and push the `dist` folder to the `gh-pages` branch.
- **API (alwaysdata):** upload `backend/lib`, `backend/scripts` and `backend/sql` to the home folder and `backend/public` to `~/www`. Create `~/config.php` on the server (it's never committed), import the data, and add the website's address to `allowed_origins`.
- **Staying up to date:** nothing to set up. The first visit of each day starts `scripts/daily.php` in the background: IMDb ratings of titles and episodes, seasons, hidden titles and 900 titles from OMDb every day (first the ones on people's pages), new anime, new TV shows, posters and the release dates of movies you're waiting for every week, new films every month. When OMDb's daily limit is used up, that part is tried again with the first visit after 4 hours. Its last output is in `~/cache/daily.log`.
- **Firebase:** add the website's domain under Authentication → Settings → Authorized domains.

## 5. User guide

**Create an account.** Click **Sign in**, then **Create account**. Enter your name, email and a password of at least 8 characters, or use **Continue with Google**. The form tells you exactly what to fix if something's missing.

**Teach it your taste.** New accounts go to **What do you like?** Tap movies you enjoyed (filter by genre at the top). After 5 likes, **See my picks** opens your personal home page.

**Home page.**
- On a computer, the buttons next to the greeting show your likes, watchlist and "not for me" counts. Click one to open that list. On a phone they're in the menu at the top right.
- **Pick for tonight** opens a page that chooses for you.
- **Coming up** opens the dates of what you're waiting for.
- **Continue watching** comes first when you're in the middle of a show.
- **Top picks** is a carousel of your 5 best matches: use ‹ ›, the small posters (dots on tablets), a swipe or the arrow keys. **See all** opens every pick.
- Rows: **Picked for you**, **New releases for you** (this year's films, sorted by your taste), **Continue the series**, **Because you liked …**, **More from <director>**, **Popular with everyone**. Hover over a poster to rate it or save it. On a phone, the round button on each poster opens the same three choices with their names.

**Anime page.** Works like the home page, for anime series and films, with its own picks. Like at least 5 anime there to unlock them: liking movies doesn't change your anime picks, and the other way round. With Hide 18+ on, anime rated TV-MA are hidden here too.

**TV page.** Works from the first visit, because the movies you like say which shows you may like. Shows you like there count more than movies, and after a few of them the page is about shows. **Because you liked … and …** groups likes that lead to the same kind of shows, so crime and comedy each get their own row. Anime have their own page and never show up here.

**Seasons.** Cards of series show how many seasons are out. **New seasons of shows you like** (and the same row for anime) lists the shows you liked that have a season coming, running now, or out in the last 12 months, with the date.

**Finish it this weekend** (on the TV page and the anime page) has shows rated 8 or more on IMDb that take between 2 and 8 hours in total. At least 25,000 people must have rated a show, because a high rating from a few people says little; for anime it's 5,000, since even famous ones get fewer votes on IMDb. The ones closest to your taste come first. Each card says how long: "6½ h · 8 episodes". A show whose season is still running waits until it's complete. The time is right to about half an hour.

**Hidden titles.** The site doesn't show titles that are mainly about sex or LGBTQ themes: not in the rows, the search, the lists or on a page of their own. A side character isn't a reason to hide a show. To hide a title or bring one back, add a line to `backend/lib/Hidden/hidden_titles.csv` with its IMDb id and `hide` or `show`, and run:

```
php backend/scripts/hide_titles.php
```

That list always wins over the rule. Nobody's ratings or watchlist are deleted: a title that comes back is where it was.

**Where you stopped.** On the page of a show or an anime, choose the season and the episode you're on, or only the season. It then appears in **Continue watching**: all of them on the home page, and each kind on its own page. After an episode, tap **Next episode** on the card or the page. At the end of a season it moves you to the next one, and after the last episode the show leaves the row until something new is out: the next episode when the season is still running, otherwise the next season. "Seen everything" does the same in one tap. "Not watching" or "Not for me" takes it out too. Having seen a show doesn't count as a like, so if you haven't rated it, a message asks "Did you like it?". You can ignore it. Started shows aren't suggested anymore, and "Coming up" follows them. Endless shows that only count years, like One Piece, have no seasons to choose from.

When one of the show's best episodes is 10 or fewer away, it says so with its rating, but never which one or why: "One of its best episodes is 4 away ★ 9.7". On small cards that's "★ 9.7 in 4 episodes". The best ones are the top tenth of the show's episodes on IMDb, with 8.5 or more and clearly above the show's average. Where IMDb cuts the seasons up in another way than we do, it says nothing rather than count wrong.

**Movie page.** It opens at once with what the card knew, and the rest follows. Poster, rating and runtime, the three buttons, the story, genres, and links to IMDb and its Parents Guide. For shows, when the next season or episode comes. "Similar to Heat and Collateral, which you liked" appears when titles you liked are among the closest to this one. Right under it are the details: director, writers, cast, language and awards. On a phone, ‹ at the top left goes back, the story shows three lines until you tap "more", and the details are one short list instead of cards. Below: earlier and next films in the series, more from the director, and "More like this" from the model.

**Like, Not for me, Watchlist.** Each button shows a confirmation message and updates everywhere at once. Rated and saved movies are never suggested again. Rating a saved title also takes it off your watchlist. For six seconds the message has an Undo button that brings everything back, also to its old place in the list; Ctrl + Z does the same. The message waits while the mouse is on it. If saving fails, the change is taken back and the message has "Try again".

**Search.** Type at least 2 letters of a title. Sort by best match, newest or oldest, and filter by decade. Both are in the page's address, so going back or refreshing keeps them, and a new search starts without them. Before you type, the page shows your last searches and all genres of movies, TV and anime. A genre opens its titles, the most popular first. Your last searches stay on your device, and signing out deletes them.

**Tabs on a phone.** A tab is there as you left it, also when you go to another one in between. Tap the one you're on to go to the top, and in Search once more to start again.

**Watchlist.** Everything you saved, in tabs for movies, TV and anime with the number of titles in each. Sort by last added or highest rated. The tab and the order are in the page's address, so going back or refreshing keeps them.

**Pick for tonight.** Can't decide? It shows one title at a time with its length, rating, story and the reason it came up. Choose anything, movies, TV or anime, and tap "Another one" until something fits, or ‹ for the one before. For movies it also says when you'd be done if you start now. About two in three titles come from your watchlist and the rest from your picks; higher ratings and closer matches come up more often. Nothing repeats until you've seen them all, and titles that you rated or that aren't out yet stay out.

**Coming up.** What's next for the titles you liked, saved or started, soonest first: new seasons, the next episode of a season that's running, and movies that aren't out yet. What was announced without a date comes last. Season dates come from TVmaze every day; movie dates come from OMDb and are asked again every week, because they move.

**Ratings.** Everything you liked or rejected, newest first.

**Profile.** Change your name, sign out, or delete your account and all its data.

## 6. API reference

Base URL: `https://watchnext.alwaysdata.net`. Answers are JSON. Errors look like `{"error": "message"}` with a matching HTTP status. Endpoints under `/me` need `Authorization: Bearer <Firebase ID token>`.

| Method and path | What it returns |
|---|---|
| `GET /search?q=` | Movies matching a title (2 to 100 characters) |
| `GET /popular?section=&genre=&limit=&offset=` | Most-rated movies, shows or anime, optionally by genre |
| `GET /items/{imdbId}` | Details plus related rows (series, director, model, shows, anime), and `similarLikes`: up to two titles you liked that are among the closest |
| `GET /me` · `PATCH /me` · `DELETE /me` | Profile (`displayName`, `hideMature`, counts); update; delete account data |
| `GET /me/recommendations?section=` | The rows of the home page, the TV page or the anime page |
| `GET /me/picks?section=&offset=&limit=` | All model picks, best match first |
| `GET /me/upcoming` | What's next for your liked, saved and started titles, soonest first |
| `GET /me/watching` | Shows and anime you started and haven't finished, last changed first |
| `PUT /me/progress/{id}` · `DELETE /me/progress/{id}` | The season and episode you're on (`{"season": 3, "episode": 5}`, or without the episode); not watching it anymore |
| `GET /me/ratings?liked=1` · `PUT /me/ratings/{id}` · `DELETE /me/ratings/{id}` | Ratings; like (`{"liked": true}`) or dislike; clear |
| `GET /me/watchlist` · `PUT /me/watchlist/{id}` · `DELETE /me/watchlist/{id}` | Watchlist, last added first; add; remove. Removing answers when it had been added (`addedAt`). Send that back with `PUT` to put the title in its old place |

`section` is `movies` (used when it's left out), `tv` or `anime`.

Series also have `seasons`: how many are out (`count`), `episodes`, how many of them in season 1, 2 and so on (`perSeason`), the `minutes` all of them take together (`null` when nobody knows), the `latest` one and the `next` one with its date.

`GET /items/{imdbId}` also has `episodeRatings`: for each season its `episodes` with their `number` and IMDb `rating`. The rating is `null` when fewer than 20 people voted. The list is empty for movies, and for series nobody rated enough. The numbers are IMDb's, so a few anime have other seasons there than in `seasons`. `bestEpisodes` has the few that stand out (`season`, `episode`, `rating`), only from seasons that both number the same way.

Each movie card has: `id`, `title`, `year`, `poster`, `ageRating`, `mature`, `imdbRating`, `myRating` (`like`, `dislike` or `null`), `inWatchlist`, `mySeason` (the season you're on; one more than the last one that is out means seen everything; `null` when you aren't watching it), `myEpisode` (the episode you're on; `null` when only the season is known), and `because` on recommendations. Cards of the watchlist and of the ratings also have `section`, and those of `/me/watching` have `section` and `bestEpisodes`. Cards of `/me/upcoming` have `coming`: `what` (`season`, `episode` or `movie`), `date` (`null` when it was only announced) and `season`.

## 7. Architecture

```
Browser (React on GitHub Pages)
   │  Firebase ID token in every /me request
   ▼
PHP REST API (alwaysdata) ──► OMDb (posters, plots), each movie fetched once and cached
   │
   ▼
MySQL: movies, users, ratings, watchlist, and the model's output (item_neighbors)
   ▲
   ├── built offline in Google Colab: EASE model on MovieLens 32M, series and director rules from Wikidata
   ├── built offline: the anime model, from MyAnimeList users' ratings (Anime_Model.ipynb, import_anime.php)
   ├── built once: which shows go with a movie, from public Amazon reviews (tools/tv_viewers)
   ├── every day on the server: seasons from TVmaze (refresh_seasons.php)
   ├── once a week on the server: anime newer than the model, from TVmaze and Wikipedia (build_new_anime.php)
   ├── once a week on the server: TV shows, and their links to movies and each other (build_tv.php)
   └── once a month on the server: links for films newer than the model, from Wikipedia (build_similar.php)
```

- **The model runs offline.** Its output is a lookup table of the top 50 similar movies for each movie. A recommendation is one SQL query plus a weighted sum, where recent likes count more.
- **New films need no training.** The model only knows films that were in MovieLens. Newer ones are linked to the others by their Wikipedia categories and by which film pages readers open together. The model's own scores are never changed.
- **TV shows** have no training either. What people who liked both chose is counted once. A new show borrows that from the known shows it is most like: what Wikipedia writes about both, the same readers, genres, years, language and country.
- **A smooth page:** a like redraws only its own card (`LibraryStore`, Observer pattern), pictures load when they come near the screen, and the blur effect is used only on the bars and dialogs that float above the page.
- **Going back:** a page returns to the exact spot, with its rows and answers as they were (`QueryCache`, `PageMemory`, `usePageScroll`). The last picks are kept on the device, so the site opens with them.
- **Frontend design:** pages use the `AuthService` and `MovieApi` interfaces, never Firebase or `fetch` directly. `createServices.js` picks the real classes and passes them through React context. Logic sits in hooks (`useApiQuery`, `usePlaceState`, `useItemActions`, `useOpenTitle`); components get data through props. All colors and sizes live in `tokens.css`.
- **Backend design:** Adapter (`CatalogProvider` → `OmdbProvider`), Decorator (`CachedCatalog`), Strategy (`Recommender` → `NeighborRecommender`, `PopularityRecommender`; `SimilaritySource` → `CategorySource`, `ClickSource`), and a small router with one controller per area.

More detail, including the model and its offline test results: [system-design.md](system-design.md).

## 8. Security

- **Passwords** never reach our code or database. Firebase Authentication stores salted scrypt hashes.
- **Every private request** carries a short-lived Firebase ID token. The PHP API checks its RS256 signature against Google's public keys, plus its audience, issuer and expiry.
- **Secrets** (database password, OMDb key) exist only in `config.php` on the server, outside the public folder. They're never committed and never sent to the browser.
- **CORS:** only the live site and `http://localhost:5173` may call the API from a browser.
- **SQL injection:** what a visitor types never becomes part of an SQL command. It is always sent separately, as a value (prepared statements).
- **XSS:** React shows every text as text, never as code. On top of that, the published site carries a Content Security Policy (`frontend/contentSecurityPolicy.js`): the browser runs only our own code and Google's sign-in, and sends data only to our API and Firebase. **A new API or script has to be added there first**, or the browser blocks it.
- **localStorage** holds your last picks, your last searches and who was signed in, for the next visit. Never passwords or tokens. Signing out empties it.

## 9. Testing checklist

Checked on the live demo:

- [x] Register, log in, log out; the session survives a refresh
- [x] Opening `/watchlist` or `/profile` while logged out goes to sign-in, then back after login
- [x] Movie data shows loading skeletons, and a clear error with "Try again" when the API can't be reached
- [x] Search, sort and decade filter; the filter is still selected after a refresh, and going back from a title
- [x] Like, dislike and watchlist update instantly, show a message with Undo, and survive a refresh
- [x] Pick for tonight: nothing repeats before everything was shown, unreleased and hidden 18+ titles never come up, and going back shows the same title
- [x] Coming up: soonest first, today's premieres included, nothing that's already out, and a title you unlike or remove leaves the list
- [x] "One of its best episodes is 4 away" counts down with every episode, also into the next season
- [x] Hidden titles appear nowhere: rows, "See all", popular lists, search, title pages, watchlist, ratings, "Continue watching" and "Coming up"
- [x] Finish it this weekend: enough votes, only 2 to 8 hours in total, also for the short shows whose length IMDb gives as a whole (Chernobyl), and nothing whose season is still running
- [x] A movie that's rated or saved disappears from recommendations
- [x] Works on a phone-sized screen (five tabs at the bottom, your account at the top right, nothing smaller than a fingertip on the posters) and on large monitors

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| "Can't reach WatchNext right now" | The API host restarted (it happens on free hosting). Wait a minute and press **Try again** |
| Movies don't load on your local copy | Make sure you're on port **5173** (the CORS allowlist) |
| Google sign-in fails on a new domain | Add the domain in Firebase → Authentication → Settings → Authorized domains |
| The old version still shows after an update | Hard refresh with **Ctrl + Shift + R** |
