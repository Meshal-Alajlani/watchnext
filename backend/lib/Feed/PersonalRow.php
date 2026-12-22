<?php
declare(strict_types=1);

// A single row made from all of the user's likes, such as "Picked for you" or "Continue the series".
final readonly class PersonalRow implements RowRule
{
    public function __construct(
        private string $key,
        private string $title,
        private string $source,
        private Recommender $recommender,
        private int $minimum = 3,
        private bool $needsFullTaste = false,  // wait until there are enough likes
        private bool $allLikes = false,        // old likes too, not only the newest ones
        private bool $showBecause = true,
    ) {
    }

    public function rows(Taste $taste): array
    {
        if ($taste->count() === 0 || ($this->needsFullTaste && !$taste->isFull())) {
            return [];
        }
        $likes = $this->allLikes ? $taste->likes() : $taste->recentLikes();
        return [new FeedRow($this->key, $this->title, $this->source, $this->recommender, $likes, $this->minimum, $this->showBecause)];
    }
}
