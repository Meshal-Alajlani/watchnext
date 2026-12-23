<?php
declare(strict_types=1);

// The "Coming up" page.
final class UpcomingController extends Controller
{
    private const MOST = 200;                  // titles in one answer

    public function __construct(
        PDO $db,
        CachedCatalog $catalog,
        Auth $auth,
        private FollowedTitles $followed,
        private UpcomingList $upcoming,
    ) {
        parent::__construct($db, $catalog, $auth);
    }

    // GET /me/upcoming  -> what's next for the titles you liked or saved, soonest first. 18+ titles stay out when hidden.
    public function upcoming(): array
    {
        $user = $this->auth->requireUser();
        $coming = array_slice($this->upcoming->among($this->followed->of((int) $user['id'])), 0, self::MOST, true);
        $cards = $this->cards($this->visible(array_keys($coming)));
        return ['results' => array_map(static fn(array $card): array => $card + ['coming' => $coming[$card['id']]], $cards)];
    }
}
