<?php
declare(strict_types=1);

// Who borrows viewers from whom. A new show has hardly any viewers of its own in the reviews, so it gets those of the
// known shows it is most like: House of the Dragon borrows from Game of Thrones.
final class BorrowedViewers
{
    private const RELATIVES = 30;              // known shows that a new show borrows from
    private const DOUBT = 0.05;                // a show that is hardly like any known one borrows less
    private const NEW_SHOWS = 2.0;             // an average is weaker than a real link; this gives new shows a fair chance

    /** @var array<string, array<string, float>>  show => [known show it borrows from => share] */
    private array $relatives = [];

    /** @var array<string, array<string, float>>  known show => [show that borrows from it => how much of a link it gets] */
    private array $borrowers = [];

    public function __construct(private Audience $audience)
    {
    }

    /** @param array<string, float> $alike  the shows most like this one => how alike */
    public function add(string $show, array $alike): void
    {
        $this->relatives[$show] = $this->shares($alike);
        // The better known a show is, and the less we know about its own viewers, the more it borrows.
        $need = self::NEW_SHOWS * $this->audience->fame($show) * (1 - $this->audience->trust($show));
        foreach ($need > 0 ? $this->relatives[$show] : [] as $relative => $share) {
            $this->borrowers[$relative][$show] = $share * $need / $this->audience->fame($relative);
        }
    }

    /** The known shows this one borrows from. @return array<string, float>  show => share, together at most 1 */
    public function relatives(string $show): array
    {
        return $this->relatives[$show] ?? [];
    }

    /** The shows that borrow from this one. @return array<string, float>  show => how much of a link it gets */
    public function borrowers(string $show): array
    {
        return $this->borrowers[$show] ?? [];
    }

    /** @return array<string, float> */
    private function shares(array $alike): array
    {
        $relatives = [];
        foreach ($alike as $relative => $value) {
            if ($this->audience->isKnown($relative)) {
                $relatives[$relative] = $value * $this->audience->trust($relative);   // the lists of shows with many viewers are better
            }
        }
        // Squared, so House of the Dragon borrows most from Game of Thrones and little from the other 29.
        $relatives = array_map(static fn(float $value): float => $value ** 2, ScoreList::best($relatives, self::RELATIVES));
        $total = array_sum($relatives) + self::DOUBT;
        return array_map(static fn(float $value): float => $value / $total, $relatives);
    }
}
