<?php
declare(strict_types=1);

// Which shows go with a film or with another show. What people really watched decides (Viewers), and where that is
// missing it is borrowed: a new show gets the viewers of the known shows it is most like (BorrowedViewers), and a new
// film those of the films it is linked to. What a title is about counts too (ShowLikeness), so every title has a list
// from its first day. A film's own spin-offs come on top.
final class ShowMatcher
{
    private const KEEP = 40;                   // shows per title
    private const CANDIDATES = 300;            // looked at per title
    private const FILM_RELATIVES = 20;         // films that a new film borrows from

    private const GENRE = 2.0;                 // a show of the same genre counts up to this much more
    private const ERA = 0.5;                   // and one from the same years up to this much more
    private const YEARS = 15;
    private const ALIKE = 0.8;                 // likeness itself counts between shows about as much as viewers do,
    private const ALIKE_NEW = 0.6;             // and even more for a new one
    private const ALIKE_FILM = 1.0;            // the same for a film and a show
    private const SPIN_OFF = 8.0;              // for films: The Batman leads to The Penguin

    /** @var array<string, array>  the shows of the TV section */
    private array $shows;
    private Audience $audience;
    private BorrowedViewers $borrowed;

    public function __construct(private Viewers $viewers, private ShowLikeness $likeness, private GenreMatch $match)
    {
    }

    /**
     * @param array<string, array> $shows  from TvShows  @param array<string, array> $pages  Wikipedia pages of the shows and films
     * @param array<string, array{year: ?int, genres: list<string>}> $films
     * @param array<string, array<string, float>> $filmLinks  film => [film the site links it to => score]
     * @return Generator<string, array<string, float>>  film or show => [show => score], best first
     */
    public function links(array $shows, array $pages, array $films, array $filmLinks): Generator
    {
        $this->shows = $shows;
        $this->audience = new Audience($this->viewers, $shows);
        $this->borrowed = new BorrowedViewers($this->audience);
        $alike = [];
        foreach ($this->likeness->all($shows, $pages) as $id => $list) {
            $this->borrowed->add($id, $list);
            $alike[$id] = ScoreList::even(array_slice($list, 0, self::KEEP, true));
        }
        yield from $this->ofShows($alike);
        yield from $this->ofFilms(array_diff_key($films, $shows), $filmLinks, $pages);
    }

    /** A show's own viewers, the ones it borrows from its relatives, and the shows that are most like it. */
    private function ofShows(array $alike): Generator
    {
        $viewers = [];
        foreach ($this->shows as $id => $_) {
            $viewers[$id] = $this->withNewShows($this->viewers->links($id));
        }
        foreach ($this->shows as $id => $show) {
            $trust = $this->audience->trust($id);
            $lists = [[$viewers[$id], $trust]];
            foreach ($this->borrowed->relatives($id) as $relative => $share) {
                $lists[] = [$viewers[$relative], $share * (1 - $trust)];
            }
            $watched = ScoreList::mix($lists);
            unset($watched[$id]);
            $likeness = self::ALIKE + self::ALIKE_NEW * (1 - $trust);
            yield $id => ScoreList::best(ScoreList::mix([[$this->fitting($watched, $show), 1.0], [$alike[$id], $likeness]]), self::KEEP);
        }
    }

    /** A film's viewers, the shows that are about the same things, and its spin-offs. */
    private function ofFilms(array $films, array $filmLinks, array $pages): Generator
    {
        $spinOffs = $this->likeness->spinOffs($this->shows, $pages);
        $alike = iterator_to_array($this->likeness->ofFilms($films, $this->shows, $pages));
        foreach ($films as $id => $film) {
            $watched = $this->fitting($this->withNewShows($this->filmViewers($id, $filmLinks[$id] ?? [])), $film);
            $about = ScoreList::best($this->fitting($alike[$id] ?? [], $film), self::KEEP);
            yield $id => ScoreList::best(ScoreList::mix([
                [$watched, 1.0], [$about, self::ALIKE_FILM], [$spinOffs[$id] ?? [], self::SPIN_OFF],
            ]), self::KEEP);
        }
    }

    /** A film's viewers; the fewer it has, the more it borrows from the films it is linked to. */
    private function filmViewers(string $id, array $linked): array
    {
        $trust = $this->audience->trustFilm($id);
        $linked = ScoreList::best(array_filter($linked, $this->audience->isKnown(...), ARRAY_FILTER_USE_KEY), self::FILM_RELATIVES);
        $total = array_sum($linked) ?: 1.0;
        $lists = [[$this->viewers->links($id), $trust]];
        foreach ($linked as $film => $score) {
            $lists[] = [$this->viewers->links($film), (1 - $trust) * $score / $total];
        }
        return ScoreList::mix($lists);
    }

    /** Adds the shows that borrow viewers from the ones in the list. Leaves out shows of other sections, like anime. */
    private function withNewShows(array $list): array
    {
        $full = [];
        foreach (array_intersect_key($list, $this->shows) as $show => $strength) {
            $full[$show] = ($full[$show] ?? 0.0) + $strength * $this->audience->trust($show) * $this->audience->fairness($show);
            foreach ($this->borrowed->borrowers($show) as $new => $share) {
                $full[$new] = ($full[$new] ?? 0.0) + $strength * $share;
            }
        }
        return ScoreList::best($full, self::CANDIDATES);
    }

    /** Prefers shows of the title's own genres and years, so a crime film doesn't lead to a sitcom everybody likes. */
    private function fitting(array $list, array $title): array
    {
        foreach ($list as $id => &$score) {
            $score *= (1 + self::GENRE * $this->match->genre($title, $this->shows[$id]))
                * (1 + self::ERA * $this->match->era($title, $this->shows[$id], self::YEARS));
        }
        unset($score);
        return ScoreList::even(ScoreList::best($list, self::CANDIDATES));
    }
}
