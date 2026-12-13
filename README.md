# WatchNext

**Movie recommendations that learn from you.** Give a thumbs up to movies you love, and WatchNext picks what to watch next, using a machine learning model trained on 32 million real ratings, plus rules for sequels and favorite directors.

CPIT-405 Web Development project, King Abdulaziz University (Fall 2026). Theme: entertainment.

- **Live demo:** https://meshal-alajlani.github.io/watchnext/
- **Presentation slides:** [docs/WatchNext-grading-criteria-slides.pdf](docs/WatchNext-grading-criteria-slides.pdf)
- **Full documentation:** [docs/documentation.md](docs/documentation.md) (installation, user guide, API, architecture)
- **System design:** [docs/system-design.md](docs/system-design.md)

## The problem

Deciding what to watch takes longer than watching. Popularity lists and chatbots give everyone the same famous titles. WatchNext learns **your** taste from your likes and finds movies you'd never have heard of but will probably love, and it tells you why it picked each one ("Because you liked Inception").

## What makes it different

- **Our own trained model.** An EASE recommender, trained in Google Colab on MovieLens 32M (about 200,000 users). It beat item-kNN and popularity on an offline test (hit rate at 10: 0.540 against 0.458 and 0.324).
- **Rules people expect:** "Continue the series" (the next film in a franchise) and "More from <director>", built from Wikidata.
- **It never repeats itself:** movies you rated or saved never come back as suggestions.
- **Family mode and a classroom version:** Hide 18+, and a version with an automatic poster check for presenting.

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

## Features (grading checklist)

| Requirement | Where it is |
|---|---|
| Registration and login | Email and password, or Google (Firebase Authentication) |
| Safe password handling | Passwords go only to Firebase, which stores salted scrypt hashes. Our server never receives a password |
| Session after refresh | Firebase keeps the session; the PHP API checks the signed ID token on every request |
| User profile page | `/profile`: name, email, Hide 18+, sign out, delete account |
| Protected routes | `/watchlist`, `/ratings`, `/picks`, `/start` and `/profile` redirect to sign-in and return afterwards; private links are hidden when signed out |
| External API | OMDb (posters, plots, ratings), called by our PHP API and cached in MySQL. Firebase is a second external service |
| Loading, errors, feedback | Skeleton loaders, error messages with "Try again", and toast messages for every like, dislike and watchlist change |
| Form validation | Sign-in and registration (email format, password length, name) and the profile name |
| Search and filtering | Search with sort (best match, newest, oldest) and decade filters; genre filters on the "pick movies" page; liked and disliked tabs |
| Data kept after refresh | Ratings, watchlist and profile in MySQL (backend); search filters in localStorage (no sensitive data) |
| One complete task | Search for a movie, filter by decade, open it, add it to the watchlist, refresh: it's still in your watchlist and your picks update |
| Responsive and accessible | Phone and desktop layouts (iOS-style tab bar on phones), labels on all controls, image alt text, full keyboard use, skip link |

### Course rubric (cpit405.gitlab.io/project)

Paths are inside `frontend/src`.

| Rubric item | Where it is |
|---|---|
| 1. HTML | Semantic tags (`header`, `nav`, `main`, `footer`, `article`, `section`) and a skip link: `components/layout/Layout.jsx` |
| 2. CSS | Responsive CSS Modules for every component, colors and sizes from `styles/tokens.css` |
| 3. Interactivity and form validation | `pages/LoginPage.jsx` (name, email, password) and `pages/ProfilePage.jsx` (name) |
| 4. User events | Click outside or press Escape to close the account menu (`components/layout/UserMenu.jsx`); arrow keys move the top-picks carousel (`pages/home/HomeHero.jsx`) |
| 5. React components | Reusable components in `components/`: `MovieCard`, `MovieGrid`, `MovieRow`, `Button`, `StateMessage` and more |
| 6. Props | `MovieGrid` passes `item` and `showBecause` to `MovieCard`; `RateButtons` gets its state and click handlers as props |
| 7. State management | `useState` inside components; React Context for the user, likes and watchlist, profile and toasts (`context/`) |
| 8. Routing and navigation | React Router in `App.jsx`, with `RequireAuth` guarding private pages |
| 9. API fetching | `services/api/HttpClient.js` (fetch with readable errors) and `hooks/useApiQuery.js` (loading, error, retry) |
| 10. Key features | Authentication, protected routes and the OMDb API, all on the live demo |
| 11. Deployment | GitHub Pages: https://meshal-alajlani.github.io/watchnext/ |
| 12. Documentation | This README with screenshots, plus [docs/documentation.md](docs/documentation.md) |
| 13. Accessibility | Alt text on every poster, labels on every field, keyboard use and a skip link |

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
| `npm run dev:classroom` | Runs the classroom version |
| `npm run build:classroom` | Builds the classroom version |
| `npm run lint` | Checks the code with ESLint |

To run your own API too (PHP 8.4 and MySQL or MariaDB), see [docs/documentation.md](docs/documentation.md#3-run-your-own-backend-optional).

## How to use it

1. **Create an account** (email and password, or Google).
2. **Pick movies you like**: tap at least 5 on the "What do you like?" page. Filter by genre to find yours faster.
3. **Home** fills with rows made for you: a top-picks carousel, "Picked for you", "Continue the series", "Because you liked …", "More from <director>".
4. On any movie, tap **👍 Like**, **👎 Not for me** or **🔖 Watchlist**. Rated and saved movies leave your suggestions.
5. **Search** any title, then sort or filter by decade.
6. **See all picks** shows every recommendation, best match first.
7. **Profile** lets you change your name, turn on Hide 18+, sign out or delete your account.

## Technologies

| Part | Technology |
|---|---|
| Website | React 19 (Vite), React Router, Context and hooks, `fetch()`, CSS Modules with design tokens |
| Sign-in | Firebase Authentication |
| Backend | PHP 8.4 REST API, MySQL (MariaDB), hosted on alwaysdata |
| Model | EASE (Embarrassingly Shallow Autoencoder) in Python, NumPy and SciPy, trained in Google Colab |
| Hosting | GitHub Pages (website), alwaysdata (API and database) |

Design patterns: Adapter (movie data providers), Decorator (MySQL cache, classroom filter), Strategy (recommenders), dependency injection through React context, and interfaces for sign-in and data (`AuthService`, `MovieApi`).

## Team and contributions

| Member | Student ID | Part they present |
|---|---|---|
| Hashim Bajaber | 2336321 | Sign-up, login and onboarding |
| Meshal Alajlani | 2335521 | Home page, recommendation model and movie page |
| Yassir Alsaedi | 2337496 | Search and filters, protected routes, responsive design |

## AI assistance

Following the course policy, we disclose that we used Claude (Anthropic) through Claude Code, between November and December 2026, for brainstorming, code generation, debugging, testing and documentation. We reviewed, ran and tested all the code, and each member can explain their part.

## Data credits

- [MovieLens 32M](https://grouplens.org/datasets/movielens/), GroupLens Research, University of Minnesota. Used to train the model; the data itself isn't included, as its license doesn't allow sharing it.
- [Wikidata](https://www.wikidata.org/) (CC0): film series and directors.
- [OMDb API](https://www.omdbapi.com/): posters, plots and ratings.
