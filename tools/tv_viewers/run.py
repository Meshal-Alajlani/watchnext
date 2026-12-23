"""Counts who liked both: which TV shows go with which movies and shows, from public Amazon reviews.

Makes tv_viewers.csv (imdb_id, likes, show_imdb_id, score), which backend/scripts/build_tv.php reads. It only has to run
once: the reviews end in September 2023, and build_tv.php looks after newer shows by itself.

It needs Python 3.10+ with numpy, about 200 MB of disk and half an hour. Run it on a server or in Colab:
    python run.py --films films.csv --work some/empty/folder
films.csv has the films of the site, with the columns id, title, year, director and actors (names separated by "|").

The steps, each in its own file. Every download is kept in --work, so a stopped run continues where it was:
    downloads.py  the reviews and products of Amazon, the shows of TVmaze, the cast lists of Wikidata
    matching.py   which film or show each product is: by its name, and by its people when Amazon left the name out
    counting.py   how many people liked each pair, and how much that says
"""
import argparse
import collections
import csv
from pathlib import Path

import counting
import downloads
import matching

LIKED = 4  # stars


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--films", type=Path, required=True)
    options.add_argument("--work", type=Path, required=True)
    options = options.parse_args()
    options.work.mkdir(exist_ok=True)

    reviews = downloads.reviews(options.work)
    products = downloads.products(options.work, wanted=set(reviews.products))
    titles = matching.titles(options.films, downloads.shows(options.work), until=downloads.LAST_REVIEW)
    matching.add_people(titles, downloads.people(options.work, list(titles)))

    title_of = matching.match(products, titles)
    print(f"{len(title_of)} of {len(products)} products are one of our {len(titles)} titles")

    likes = collections.defaultdict(set)  # title => the people who liked it
    title_by_number = [title_of.get(product) for product in reviews.products]
    for person, product, stars in zip(reviews.person, reviews.product, reviews.stars):
        if stars >= LIKED and title_by_number[product]:
            likes[title_by_number[product]].add(person)

    rows = counting.links(likes, shows={id for id, title in titles.items() if title.is_show})
    file = options.work / "tv_viewers.csv"
    with open(file, "w", encoding="utf-8", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["imdb_id", "likes", "show_imdb_id", "score"])
        writer.writerows(rows)
    print(f"{len(rows)} links in {file}")


if __name__ == "__main__":
    main()
