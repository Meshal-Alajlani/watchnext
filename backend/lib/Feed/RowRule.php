<?php
declare(strict_types=1);

// Strategy interface: one kind of row, such as "Picked for you" or "Because you liked X".
// A page is a list of these (see Sections), so a new kind of row is a new class and one line there.
interface RowRule
{
    /** @return list<FeedRow>  empty when this row doesn't fit the user */
    public function rows(Taste $taste): array;
}
