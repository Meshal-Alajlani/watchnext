<?php
// WatchNext REST API: the single entry point. Every URL is routed here (see .htaccess).
// Answers are JSON. Errors look like {"error": "message"} with a matching HTTP status code.
declare(strict_types=1);

require __DIR__ . '/../lib/bootstrap.php';
register_shutdown_function(DailyJobs::startIfDue(...));   // after the answer: the daily update, if it's due

try {
    Http::protect();
    $config = Database::config();
    Http::cors($config['allowed_origins'] ?? ['http://localhost:5173']);

    $db = Database::connect();
    $catalog = new CachedCatalog($db, new OmdbProvider((string) ($config['omdb_key'] ?? '')));
    register_shutdown_function($catalog->fetchPostponed(...));   // after the answer too
    $auth = new Auth($db, $config);
    // The movie, TV and anime sections; the config says which lists of similar movies to recommend from.
    $sections = new Sections($db, $config['similar_methods'] ?? ['ease'], (float) ($config['recent_decay'] ?? 0.9));
    $items = new ItemsController($db, $catalog, $auth, $sections);
    $me = new UserController($db, $catalog, $auth, $sections);
    $dates = new UpcomingList([new SeasonDates(new SeasonGuide($db)), new MovieDates($db)]);
    $progress = new ProgressController($db, $catalog, $auth, new SeasonProgress($db), new SeasonGuide($db));
    $upcoming = new UpcomingController($db, $catalog, $auth, new FollowedTitles($db), $dates);

    $router = new Router();
    $router->add('GET', '/', fn() => ['name' => 'WatchNext API', 'status' => 'ok']);

    // Anyone can use these. When signed in, each title also shows your thumbs, watchlist state and season.
    // Routes marked (section) also take ?section=tv or ?section=anime; without it they answer about movies.
    $router->add('GET', '/search', fn() => $items->search());                  // ?q=inception
    $router->add('GET', '/popular', fn() => $items->popular());                // ?genre=Comedy&limit=20&offset=0 (section)
    $router->add('GET', '/items/{id}', fn(string $id) => $items->item($id));   // details + related rows

    // These need sign-in.
    $router->add('GET', '/me', fn() => $me->me());
    $router->add('PATCH', '/me', fn() => $me->updateMe());                     // {"hideMature": true}
    $router->add('DELETE', '/me', fn() => $me->deleteMe());
    $router->add('GET', '/me/recommendations', fn() => $me->recommendations()); // (section)
    $router->add('GET', '/me/picks', fn() => $me->picks());                    // ?offset=0&limit=24 (section)
    $router->add('GET', '/me/upcoming', fn() => $upcoming->upcoming());
    $router->add('GET', '/me/ratings', fn() => $me->ratings());                // ?liked=1 for likes only
    $router->add('PUT', '/me/ratings/{id}', fn(string $id) => $me->rate($id)); // {"liked": true}
    $router->add('DELETE', '/me/ratings/{id}', fn(string $id) => $me->unrate($id));
    $router->add('GET', '/me/watchlist', fn() => $me->watchlist());
    $router->add('PUT', '/me/watchlist/{id}', fn(string $id) => $me->addToWatchlist($id));
    $router->add('DELETE', '/me/watchlist/{id}', fn(string $id) => $me->removeFromWatchlist($id));
    $router->add('GET', '/me/watching', fn() => $progress->watching());
    $router->add('PUT', '/me/progress/{id}', fn(string $id) => $progress->set($id)); // {"season": 3, "episode": 5}: where you are
    $router->add('DELETE', '/me/progress/{id}', fn(string $id) => $progress->clear($id));

    Http::json($router->dispatch($_SERVER['REQUEST_METHOD'] ?? 'GET', Router::path()));
} catch (ApiError $e) {
    Http::json(['error' => $e->getMessage()], $e->status);
} catch (Throwable $e) {
    error_log('WatchNext API: ' . $e);   // full details go to the server's error log, never to the browser
    Http::json(['error' => 'Server error'], 500);
}
