<?php
declare(strict_types=1);

// What everyone likes. Always there, so a new user's page is never empty.
final readonly class PopularRow implements RowRule
{
    public function __construct(private Recommender $recommender, private string $title, private string $titleForNewUsers)
    {
    }

    public function rows(Taste $taste): array
    {
        return [new FeedRow('popular', $taste->count() > 0 ? $this->title : $this->titleForNewUsers, 'popularity', $this->recommender)];
    }
}
