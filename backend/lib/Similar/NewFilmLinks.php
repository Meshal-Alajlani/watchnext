<?php
declare(strict_types=1);

// Connects the films our trained model has never seen to all the others, and leaves the model's own scores
// alone. A new film takes the score the model gives to its own pick at the same place: if Wikipedia puts it
// 3rd among the films similar to Dune, it gets the score of the model's 3rd pick for Dune. So both kinds
// of film can be added up and ranked together.
final class NewFilmLinks
{
    private const PER_KNOWN_FILM = 20;         // new films added to the list of a film the model knows

    /**
     * @param float $trust   how much a link from Wikipedia counts next to one from the model (1 = the same)
     * @param string $model  the method our trained model's rows have
     */
    public function __construct(private PDO $db, private SimilarityMixer $mixer, private float $trust, private string $model = 'ease')
    {
    }

    /** @return array<string, array<string, float>> film => [related film => score]; every pair has a new film in it */
    public function build(array $films): array
    {
        $curves = $this->modelScores();
        $average = $this->average($curves);
        $links = [];
        foreach ($this->mixer->mix($films) as $id => $similar) {
            $known = isset($curves[$id]);
            $curve = $curves[$id] ?? $average;
            foreach (array_slice(array_keys($similar), 0, count($curve)) as $place => $other) {
                // Two films the model knows: it already has its own answer.
                if (!$known || !isset($curves[$other])) {
                    $links[$id][$other] = $this->trust * $curve[$place];
                    if ($known && count($links[$id]) === self::PER_KNOWN_FILM) {
                        break;
                    }
                }
            }
        }
        return $links;
    }

    /** @return array<string, list<float>> film => the model's scores for its neighbours, highest first */
    private function modelScores(): array
    {
        $rows = $this->db->prepare('SELECT item_id, score FROM item_neighbors WHERE method = ?');
        $rows->execute([$this->model]);
        $scores = $rows->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_COLUMN);
        foreach ($scores as &$list) {
            $list = array_map('floatval', $list);
            rsort($list);
        }
        return $scores;
    }

    /** The usual score at each place, for films that have no model scores of their own. @return list<float> */
    private function average(array $curves): array
    {
        $sum = [];
        foreach ($curves as $list) {
            foreach ($list as $place => $score) {
                $sum[$place] = ($sum[$place] ?? 0.0) + $score;
            }
        }
        return array_map(static fn(float $total): float => $total / count($curves), $sum);
    }
}
