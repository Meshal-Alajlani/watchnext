<?php
declare(strict_types=1);

// How big the audience of a title is, and how far its reviews can be trusted. Where a show has few reviews, its votes
// on IMDb tell how many it would have had.
final class Audience
{
    // Likes at which a title's own viewers count for half and the borrowed ones for the other half.
    private const TRUST_SHOW = 25;
    private const TRUST_FILM = 40;
    private const FEWEST = 5;                  // with fewer it is not a known title
    private const PLENTY = 500;                // with more it doesn't need to borrow

    private const FAME = 0.65;                 // how much a show's fame says about how many viewers of a title like it
    private const FOREIGN = 0.3;               // how many of these reviewers, all American, watch a show in another language

    // The reviews come from Amazon, where Amazon's own shows are far too common. A show with more than NORMAL times the
    // likes its votes suggest counts less.
    private const NORMAL = 3.0;
    private const CORRECTION = 0.5;

    private float $likesPerVote;

    /** @var array<string, float>  the answers of fairness(), which is asked for the same shows again and again */
    private array $fair = [];

    /** @param array<string, array> $shows  from TvShows */
    public function __construct(private Viewers $viewers, private array $shows)
    {
        // Likes grow about as fast as the square root of the votes.
        $logs = [];
        foreach ($shows as $id => $show) {
            if ($this->isKnown($id)) {
                $logs[] = log($viewers->likes($id) / sqrt($show['votes']));
            }
        }
        $this->likesPerVote = $logs ? exp(array_sum($logs) / count($logs)) : 1.0;
    }

    public function isKnown(string $title): bool
    {
        return $this->viewers->likes($title) >= self::FEWEST;
    }

    /** How far a show's own viewers decide: 0 when it has none, 0.5 at TRUST_SHOW likes, and 1 when it has plenty. */
    public function trust(string $show): float
    {
        $likes = $this->viewers->likes($show);
        return $likes > self::PLENTY ? 1.0 : $likes / ($likes + self::TRUST_SHOW);
    }

    public function trustFilm(string $film): float
    {
        $likes = $this->viewers->likes($film);
        return $likes / ($likes + self::TRUST_FILM);
    }

    public function fame(string $show): float
    {
        $guess = $this->usual($show) * ($this->shows[$show]['language'] === 'English' ? 1.0 : self::FOREIGN);
        return ($this->viewers->likes($show) * $this->trust($show) + $guess * (1 - $this->trust($show))) ** self::FAME;
    }

    /** 1, or less for a show that is too common in the reviews. */
    public function fairness(string $show): float
    {
        return $this->fair[$show] ??= min(1.0,
            (self::NORMAL * $this->usual($show) / max($this->viewers->likes($show), $this->usual($show))) ** self::CORRECTION);
    }

    /** The likes a show with this many votes usually has. */
    private function usual(string $show): float
    {
        return $this->likesPerVote * sqrt($this->shows[$show]['votes']);
    }
}
