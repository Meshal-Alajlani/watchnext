# WatchNext

**Movie recommendations that learn from you.** Give a thumbs up to movies you love, and WatchNext picks what to watch next, using a machine learning model trained on 32 million real ratings, plus rules for sequels and favorite directors.

CPIT-405 Web Development project, King Abdulaziz University (Fall 2026). Theme: entertainment.

- **Live demo:** https://meshal-alajlani.github.io/watchnext/
- **Presentation slides:** [docs/presentation.pdf](docs/presentation.pdf)
- **Full documentation:** [docs/documentation.md](docs/documentation.md) (installation, user guide, API, architecture)
- **System design:** [docs/system-design.md](docs/system-design.md)

## The problem

Deciding what to watch takes longer than watching. Popularity lists and chatbots give everyone the same famous titles. WatchNext learns **your** taste from your likes and finds movies you'd never have heard of but will probably love, and it tells you why it picked each one ("Because you liked Inception").

## What makes it different

- **Our own trained model.** An EASE recommender, trained in Google Colab on MovieLens 32M (about 200,000 users). It beat item-kNN and popularity on an offline test (hit rate at 10: 0.540 against 0.458 and 0.324).
- **A separate anime section.** Series and films, with their own model trained on ratings from about 187,000 anime fans. In an offline test, a hidden favorite was among 10 picks for 78% of people, against 58% when showing the most popular anime. Movie likes and anime likes never mix.
- **TV shows from the movies you like.** Liked Goodfellas and Casino? The TV page starts with The Sopranos before you rate a single show. It knows what people who liked both chose, and new shows borrow that from the older shows they are most like.
- **Rules people expect:** "Continue the series" (the next film in a franchise) and "More from <director>", built from Wikidata.
- **It never repeats itself:** movies you rated or saved never come back as suggestions.
- **Hide 18+ with one switch:** movies rated R, NC-17 and TV-MA disappear from every page.

## Screenshots

| Home | Search with sort and decade filters |
|---|---|
| ![WatchNext home page with the "Find what to watch next" welcome](docs/screenshots/home.jpg) | ![Search results for "star", with sort and decade filters](docs/screenshots/search.jpg) |
| **Movie page** (data from the OMDb API) | **Form validation** on sign-up |
| ![Movie page for Inception with poster, rating, plot and Like, Not for me and Watchlist buttons](docs/screenshots/movie.jpg) | ![Sign-up form showing an error message under each empty field](docs/screenshots/sign-up-validation.jpg) |

<p align="center">
  <img src="docs/screenshots/phone.jpg" width="300" alt="The Inception movie page on a phone, with the tab bar at the bottom"><br>
  <em>On a phone: the same pages, with an iOS-style tab bar</em>
</p>

## Features

Each part below lists the code that does it. Paths are inside `frontend/src` unless they start with `backend/`.

### Functionality

**Authentication**

| What | Code |
|---|---|
| Registration and login with email and password, or Google, plus "Forgot password" | `pages/LoginPage.jsx`, `services/auth/FirebaseAuthService.js` |
| Safe password handling: passwords go only to Firebase, which stores salted hashes. Our server never receives a password, and nothing sensitive goes in localStorage | `services/auth/FirebaseAuthService.js` |
| A session that lasts across page refreshes: Firebase restores it, and our API checks the signed ID token (RS256) on every request | `context/auth/AuthProvider.jsx`, `backend/lib/Auth/FirebaseAuth.php` |
| User profile page: name, email, sign out, delete account | `pages/ProfilePage.jsx` |

**Protected routes**

| What | Code |
|---|---|
| `/start`, `/picks`, `/anime/start`, `/anime/picks`, `/watchlist`, `/ratings` and `/profile` send signed-out visitors to sign-in, then back to the page they asked for | `components/auth/RequireAuth.jsx`, `App.jsx` |
| Private links show only when you are signed in | `components/layout/NavBar.jsx`, `components/layout/UserMenu.jsx` |

**External API**

| What | Code |
|---|---|
| OMDb (posters, plots, cast, age ratings). Our PHP API calls it, so the key stays secret, and caches each movie in MySQL | `backend/lib/Catalog/OmdbProvider.php`, `backend/lib/Catalog/CachedCatalog.php` |
| `fetch()` in one class, with readable error messages | `services/api/HttpClient.js` |
| Loading state (skeletons), a clear error message with "Try again", and data shown in readable pages | `hooks/useApiQuery.js`, `pages/movie/MoviePage.jsx`, `components/ui/StateMessage.jsx` |

**Extra features**

| What | Code |
|---|---|
| Form validation on sign-up, sign-in and the profile name, with the message under each field | `pages/LoginPage.jsx`, `pages/ProfilePage.jsx` |
| Search with sort (best match, newest, oldest) and decade filters; genre filters on the "pick movies" page, and a page for every genre | `pages/search/`, `domain/searchFilters.js`, `pages/OnboardingPage.jsx` |
| Data kept after refresh: likes and the watchlist in MySQL (backend); search filters in the page's address; your last searches in localStorage | `context/library/LibraryProvider.jsx`, `domain/searchFilters.js`, `services/memory/RecentSearches.js` |
| One complete task: search for a movie, filter by decade, open it, add it to the watchlist, refresh: it's still there | All of the above |

### User interface

| What | Code |
|---|---|
| One consistent design: all colors, sizes and fonts come from one file | `styles/tokens.css` |
| Phone and desktop layouts. On phones: tabs that stay as you left them, a Back button, panels you can swipe away, and one bigger button on each poster for fingers instead of three small ones | `components/layout/TabBar.jsx`, `components/layout/BackButton.jsx`, `components/ui/BottomSheet.jsx`, `components/movie/CardActions.jsx` |
| Opening a title shows its page at once, and the poster moves from the card to the page | `hooks/useOpenTitle.js`, `components/movie/OpeningPoster.jsx`, `pages/movie/MoviePage.jsx` |
| Feedback for every action: skeletons while loading, a message with Undo after every like, dislike, watchlist and episode change (Ctrl + Z works too), and "Try again" when saving fails | `context/toast/`, `context/library/LibraryActions.js`, `hooks/useUndoKey.js` |
| Labels on every field, alt text on every poster, full keyboard use and a skip link | `components/layout/Layout.jsx`, `components/movie/MovieCard.jsx`, `pages/LoginPage.jsx` |

### Code quality

| What | Code |
|---|---|
| Separate folders for components, pages, hooks, context, services, helpers and styles, with reusable components (`MovieCard`, `MovieGrid`, `Button`, `StateMessage`…) | `components/`, `pages/`, `hooks/`, `context/`, `services/`, `domain/`, `styles/` |
| React hooks and Context, React Router, `fetch()`, CSS Modules | `context/`, `App.jsx`, `services/api/HttpClient.js`, `*.module.css` |
| Errors are handled and don't crash the app: an error boundary around every page | `components/ui/ErrorBoundary.jsx` |

### Innovation

| What | Code |
|---|---|
| Our own recommendation model (EASE), trained on 32 million MovieLens ratings. Your picks come from the movies you liked, with recent likes counting more | `backend/lib/Recommend/NeighborRecommender.php` |
| New films are recommended without retraining the model, through Wikipedia categories and reader clicks | `backend/lib/Similar/`, `backend/scripts/build_similar.php` |
| Anime seasons that stay current: how many are out, and when the next season of a show you like starts | `backend/lib/Airing/`, `domain/seasons.js` |
| IMDb ratings from IMDb's own daily file, and posters from Wikipedia, for the titles OMDb hasn't answered yet | `backend/lib/Catalog/ImdbRatings.php`, `backend/lib/Catalog/WikipediaPosters.php` |
| The IMDb rating of every episode, season by season, so you see where a show gets good or falls off | `backend/lib/Episodes/`, `pages/movie/EpisodeRatings.jsx`, `domain/episodeRatings.js` |
| "One of its best episodes is 4 away", for the shows you're watching | `backend/lib/Episodes/BestEpisodes.php`, `domain/bestEpisodes.js`, `components/progress/NextBest.jsx` |
| "Finish it this weekend": shows and anime rated 8 or more that take 8 hours or less in total and that many people rated, sorted by your taste | `backend/lib/Recommend/WeekendShows.php`, `backend/lib/Airing/ShowLength.php` |
| Topics the site leaves out everywhere, by one rule plus a list checked by hand | `backend/lib/Hidden/`, `backend/scripts/hide_titles.php` |
| The site updates itself: the first visit of each day starts the daily jobs in the background | `backend/lib/DailyJobs.php`, `backend/scripts/daily.php` |
| Rows that explain themselves: "New releases for you", "Because you liked …", "Continue the series", "More from <director>" | `backend/lib/Feed/` |
| An anime section with its own model and rows. A section is only a list of settings and row rules, so another one can be added without touching the pages | `backend/lib/Feed/Sections.php`, `domain/sections.js`, `pages/SectionPage.jsx`, `colab/Anime_Model.ipynb` |
| A TV section that links movies to shows, with a row for each different taste you have | `tools/tv_viewers/`, `backend/lib/Similar/ShowMatcher.php`, `backend/lib/Feed/TasteGroups.php` |
| A watchlist with tabs for movies, TV and anime, sorted by last added or highest rated | `domain/watchlist.js`, `pages/WatchlistPage.jsx`, `backend/lib/Library/Watchlist.php` |
| "Pick for tonight": one title at a time from the watchlist and the picks, for when you can't decide | `domain/tonight.js`, `hooks/useTonight.js`, `pages/tonight/` |
| "Coming up": the dates of new seasons, episodes and movies you liked or saved, soonest first | `backend/lib/Upcoming/`, `domain/upcoming.js`, `pages/upcoming/` |
| "Where you stopped": choose the season and episode you're on, and "Continue watching" keeps the shows you haven't finished, with one tap for the next episode. A new episode or season brings a finished one back | `backend/lib/Library/SeasonProgress.php`, `backend/lib/Library/ContinueWatching.php`, `domain/progress.js`, `components/progress/`, `components/movie/WatchingCard.jsx` |
| Liking a movie redraws its own card and not the whole page | `context/library/LibraryStore.js` |

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The site uses the live API by default, so it works right away with real data. Use port 5173: the API only accepts requests from that address and the live site.

Other commands (in `frontend`):

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `frontend/dist` |
| `npm run lint` | Checks the code with ESLint |

To run your own API too (PHP 8.4 and MySQL or MariaDB), see [docs/documentation.md](docs/documentation.md#3-run-your-own-backend-optional).

## How to use it

1. **Create an account** (email and password, or Google).
2. **Pick movies you like**: tap at least 5 on the "What do you like?" page. Filter by genre to find yours faster.
3. **Home** fills with rows made for you: a top-picks carousel, "Picked for you", "Continue the series", "Because you liked …", "More from <director>".
4. On any movie, tap **👍 Like**, **👎 Not for me** or **🔖 Watchlist**. Rated and saved movies leave your suggestions.
5. **Anime** works the same way: like at least 5 anime there, and the page fills with series and films for you.
6. **TV shows** starts from the movies you like. Like shows there too, and they take over.
7. **Search** any title (Japanese names work too, like "Shingeki no Kyojin"), then sort or filter by decade.
8. **See all picks** shows every recommendation, best match first.
9. **Profile** lets you change your name, sign out or delete your account.

## Technologies

| Part | Technology |
|---|---|
| Website | React 19 (Vite), React Router, Context and hooks, `fetch()`, CSS Modules with design tokens |
| Sign-in | Firebase Authentication |
| Backend | PHP 8.4 REST API, MySQL (MariaDB), hosted on alwaysdata |
| Model | EASE (Embarrassingly Shallow Autoencoder) in Python, NumPy and SciPy, trained in Google Colab |
| Hosting | GitHub Pages (website), alwaysdata (API and database) |

Design patterns: Adapter (movie data providers), Decorator (MySQL cache), Strategy (recommenders), dependency injection through React context, and interfaces for sign-in and data (`AuthService`, `MovieApi`).

## Team and contributions

| Member | Part they present |
|---|---|
| Hashim Bajaber | Sign-up, login and onboarding |
| Meshal Alajlani | Home page, recommendation model and movie page |
| Yassir Alsaedi | Search and filters, protected routes, responsive design |

## AI assistance

Following the course policy, we disclose that we used Claude (Anthropic) through Claude Code, between November and December 2026, for brainstorming, code generation, debugging, testing and documentation. We reviewed, ran and tested all the code, and each member can explain their part.

## Data credits

- [MovieLens 32M](https://grouplens.org/datasets/movielens/), GroupLens Research, University of Minnesota. Used to train the model; the data itself isn't included, as its license doesn't allow sharing it.
- [User Animelist Dataset](https://www.kaggle.com/datasets/ramazanturann/user-animelist-dataset) by Ramazan Turan (CC BY-NC 4.0): anime ratings from MyAnimeList users, used to train the anime model. The data itself isn't included.
- [anime-lists](https://github.com/Fribb/anime-lists) by Fribb: matches MyAnimeList ids to IMDb ids.
- [Amazon Reviews 2023](https://amazon-reviews-2023.github.io/) by the McAuley Lab, UC San Diego (Hou et al., 2024): who liked which movies and shows, used to link them. The data itself isn't included.
- [TVmaze](https://www.tvmaze.com/) (CC BY-SA): the list of TV shows, seasons, episode dates, and some posters and summaries.
- [Wikipedia](https://en.wikipedia.org/) (CC BY-SA): what new films, shows and anime are about, and some posters.
- [Wikidata](https://www.wikidata.org/) (CC0): film series, directors and cast.
- [IMDb](https://www.imdb.com) ratings, from the [files IMDb publishes for personal use](https://developer.imdb.com/non-commercial-datasets/). Information courtesy of IMDb (https://www.imdb.com). Used with permission.
- [OMDb API](https://www.omdbapi.com/): posters, plots, cast and age ratings.
