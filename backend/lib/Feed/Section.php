<?php
declare(strict_types=1);

// One part of the site with its own taste and its own rows: movies, TV shows or anime. Sections builds them.
final readonly class Section
{
    /**
     * @param string $countsWhen      SQL condition on `items i`: which likes count as taste in this section
     * @param string $catalog         SQL query for everything in the section, with the columns id, popularity and genres
     * @param list<string> $genres    the genres people can filter by
     * @param Recommender $picks      the model behind "Picked for you" and "See all"
     * @param list<RowRule> $rules    in the order they choose movies: the first rule gets first pick
     * @param list<string> $display   row keys in the order they appear on the page
     * @param string $helpsWhen       SQL condition on `items i`: likes from another section that help out (see Taste)
     */
    public function __construct(
        public string $key,
        public string $countsWhen,
        public string $catalog,
        public array $genres,
        public Recommender $picks,
        public array $rules,
        public array $display,
        public string $helpsWhen = 'FALSE',
    ) {
    }
}
