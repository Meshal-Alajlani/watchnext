# WatchNext: Video and presentation script

Target length: about 8 minutes (the limit is 5 to 10). Record the **live demo** (https://meshal-alajlani.github.io/watchnext/) in the classroom version, signed in with a demo account that has only liked family-friendly movies.

Before recording:
- Create a fresh demo account and like 6 to 8 family movies (Toy Story, Finding Nemo, The Lion King, Star Wars, The Lord of the Rings, Harry Potter…).
- Add 2 movies to the watchlist.
- Close other tabs, set the browser zoom to 100%, and hard refresh (Ctrl + Shift + R).

Replace _Member_ with the person presenting each part. Each member should present the part they built.

| Time | Who | Show | Say |
|---|---|---|---|
| 0:00–0:40 | _Member 1_ | Welcome page | Team and roles. The problem: choosing what to watch takes longer than watching, and lists show everyone the same famous movies. WatchNext learns your taste. |
| 0:40–1:40 | _Member 1_ | Create account, then validation errors | Registration with email or Google. Show the form errors (bad email, short password). Passwords never touch our server: Firebase stores salted hashes. |
| 1:40–2:30 | _Member 1_ | "What do you like?", genre filter, likes | Onboarding: filter by genre, like movies, and the progress bar unlocks the picks after 5 likes. |
| 2:30–4:00 | _Member 2_ | Home page | Widgets, the top-picks carousel (‹ ›), rows with "Because you liked …". Explain the model: EASE trained in Colab on 32 million MovieLens ratings, 0.540 hit rate against 0.324 for popularity. Rated or saved movies never come back. |
| 4:00–5:00 | _Member 2_ | Movie page | Details from the OMDb API (loaded through our PHP API and cached in MySQL), series rows, more from the director, "More like this" from the model. Like, Not for me, Watchlist, each with a message. |
| 5:00–6:00 | _Member 3_ | Search | Search "star", sort by newest, filter by decade, refresh: the filter is remembered (localStorage). Add a result to the watchlist, refresh: it's still there (backend). That's the complete task. |
| 6:00–6:45 | _Member 3_ | Log out, open /watchlist | Protected routes: you're sent to sign-in, then back to the page after logging in. Profile page: name, sign out. |
| 6:45–7:30 | _Member 3_ | Phone view (browser device mode), slow network | Responsive layout with a tab bar, loading skeletons, and the error message with "Try again". |
| 7:30–8:15 | _All_ | Architecture slide or `docs/system-design.md` | React (Router, Context, hooks, fetch, CSS Modules), PHP REST API and MySQL on alwaysdata, Firebase Auth. Design patterns: interfaces for sign-in and data, dependency injection, Adapter, Decorator, Strategy. |

## Questions to prepare for

- **Why a PHP API between React and OMDb?** It keeps the OMDb key secret, caches every movie so we stay under 1,000 calls a day, and holds users' ratings and the model's output.
- **How does the model work?** EASE learns a movie-to-movie weight table from who liked what. Your score for a movie is the sum of its weights from the movies you liked, with recent likes counting more.
- **How is the login secure?** Firebase handles passwords; our API checks the signed ID token (RS256) on every request; queries use prepared statements; secrets stay on the server.
- **What happens when the API fails?** Each page shows a clear error with "Try again", and an error boundary catches unexpected crashes.
- **What would you add next?** TV shows and anime (TVmaze and AniList), and a content-based model for new releases.
