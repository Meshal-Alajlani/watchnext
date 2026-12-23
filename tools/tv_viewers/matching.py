"""Which of our films and shows is this Amazon product?

ByName reads the product's name: "The Sopranos: The Complete First Season (Blu-ray)" is The Sopranos.
ByPeople is for the many Prime Video products without a name. Their cast and directors give them away.
"""
import collections
import csv
import dataclasses
import math
import re
import unicodedata

WELL_KNOWN = 3000  # votes on IMDb: the shows the site has


@dataclasses.dataclass
class Title:
    id: str
    is_show: bool
    name: str
    year: int | None = None
    votes: int = 0          # for films we don't have them, and the order of films.csv decides
    network: str = ""
    cast: set = dataclasses.field(default_factory=set)
    crew: set = dataclasses.field(default_factory=set)


def titles(films_file, shows, until):
    """All our titles by IMDb id. A title that is both, like Band of Brothers, counts as a film here.

    Titles that came out after `until` ("2023-09") are left out: nobody can have reviewed them, so their name can only
    belong to an older one. Shogun in the reviews is the series from 1980.
    """
    found = {}
    with open(films_file, encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            year = int(row["year"]) if row["year"] else None
            if year and year > int(until[:4]):
                continue
            found[row["id"]] = Title(row["id"], False, row["title"], year, crew=_people(row["director"].split("|")),
                                     cast=_people(row.get("actors", "").split("|")))
    for id, show in shows.items():
        if id not in found and show["start"][:7] <= until:
            found[id] = Title(id, True, show["name"], votes=show["votes"], network=show["network"])
    return found


def add_people(titles, credits):
    for id, credit in credits.items():
        if id not in titles:            # saved by an earlier run with another list of films
            continue
        titles[id].cast |= _people(credit["cast"])
        titles[id].crew |= _people(credit["crew"])


def match(products, titles):
    """@return {Amazon's id: IMDb id}, for the products that are one of ours"""
    by_name = ByName(titles)
    found = {product.id: id for product in products if product.name and (id := by_name.find(product))}

    # What the named products say about their people and their number of ratings helps to recognise the others.
    ratings = collections.defaultdict(list)
    for product in products:
        if id := found.get(product.id):
            titles[id].cast |= _people(product.actors)
            titles[id].crew |= _people(product.directors)
            if product.department == "Prime Video":
                ratings[id].append(product.ratings)
    by_people = ByPeople(titles, ratings)
    found |= {product.id: id for product in products if not product.name and (id := by_people.find(product))}
    return {product: id for product, id in found.items() if not titles[id].is_show or titles[id].votes >= WELL_KNOWN}


# ---------------------------------------------------------------- by name

_NUMBER = r"one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve"
_NTH = r"first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|final|last|entire|\d+(?:st|nd|rd|th)"
# What comes after a show's name when the product is a season or a box: ": The Complete Third Season", " - Volume 2".
_SEASON = re.compile(
    rf"[\s:,\-–—|]*\(?\b(?:the\s+)?(?:(?:complete|entire|full|{_NTH})\s+(?:and\s+final\s+)?)*(?:(?:{_NTH})\s+)?(?:(?:complete|entire|full)\s+)?"
    rf"(?:seasons?|series|s\d{{1,2}}\b|collection|box(?:ed)?\s?set|episodes?|mini-?series|part\s+\d|vol(?:ume|\.)?\s*\d|year\s+(?:\d|{_NUMBER})"
    r"|dvd\s+set|gift\s+set)\b.*$", re.I)
_EDITION = re.compile(
    r"\s+(?:dvd|blu-?ray|vhs|4k|uhd|digital|widescreen|full\s?screen|special edition|collector'?s edition|ultimate edition|director'?s cut"
    r"|extended.*|unrated.*|remastered|anniversary edition|theatrical.*)\b.*$", re.I)
_TV_SHELF = re.compile(r"(^|\|)(TV|Television|TV Series|HBO)(\||$)", re.I)


class ByName:
    def __init__(self, titles):
        self._films, self._shows = collections.defaultdict(list), collections.defaultdict(list)
        for title in sorted(titles.values(), key=lambda title: -title.votes):  # the best known one of a name first
            (self._shows if title.is_show else self._films)[simple(title.name)].append(title)

    def find(self, product):
        name, year = _without_brackets(product.name)
        show_name = _SEASON.sub("", name)
        is_season = show_name != name and len(show_name) > 1
        spellings = simple(name), simple(_EDITION.sub("", name))
        shows = self._shows.get(simple(show_name)) if is_season else self._first(self._shows, spellings)
        if is_season and shows:
            return self._right_show(shows, product).id
        films = self._first(self._films, spellings)
        if films and shows:
            return self._film_or_show(self._right_film(films, product, year), self._right_show(shows, product), product)
        if films and not is_season:
            return self._right_film(films, product, year).id
        return self._right_show(shows, product).id if shows else self._part_of_show(name, product)

    @staticmethod
    def _first(names, spellings):
        return next((names[spelling] for spelling in spellings if spelling in names), None)

    @staticmethod
    def _right_show(shows, product):
        """Three shows are called Manhunt. The cast tells which one this is, then the shelf of the BBC. Else the best known."""
        best = max(shows, key=lambda show: _in_common(product, show))  # the first of the best, so the best known of them
        if _in_common(product, best):
            return best
        if "BBC" in product.categories and "american" not in product.name.lower():
            return next((show for show in shows if show.network.startswith("BBC")), shows[0])
        return shows[0]

    def _part_of_show(self, name, product):
        """Manhunt: Unabomber is Manhunt, and Sherlock: The Abominable Bride is Sherlock, if the same people play in it."""
        show_name, colon, _ = name.partition(":")
        shows = self._shows.get(simple(show_name), []) if colon else []
        shows = [show for show in shows if _in_common(product, show) >= 2]
        return self._right_show(shows, product).id if shows else None

    @staticmethod
    def _right_film(films, product, year):
        directors = _people(product.directors)
        same_director = [film for film in films if directors & film.crew]
        same_year = [film for film in films if year and film.year and abs(film.year - year) <= 1]
        return (same_director or same_year or films)[0]

    @staticmethod
    def _film_or_show(film, show, product):
        """Fargo is both. The director, the shelf and the length tell which one this is."""
        hours = int(found.group(1)) if (found := re.match(r"(\d+) hours", product.length)) else 0
        if _people(product.directors) & film.crew:
            return film.id
        if _TV_SHELF.search(product.categories) or hours >= 4 or (product.department == "Prime Video" and len(product.directors) >= 3):
            return show.id
        return film.id if product.length else None


# ---------------------------------------------------------------- by people

class ByPeople:
    def __init__(self, titles, ratings):
        """ratings: title => how many ratings its other products have"""
        self._titles, self._ratings = titles, ratings
        self._acted_in, self._made = collections.defaultdict(list), collections.defaultdict(list)
        for id, title in titles.items():
            for person in title.cast:
                self._acted_in[person].append(id)
            for person in title.crew:
                self._made[person].append(id)

    def find(self, product):
        actors, directors = _people(product.actors), _people(product.directors)
        acted = collections.Counter(id for person in actors for id in self._acted_in.get(person, ()))
        made = collections.Counter(id for person in directors for id in self._made.get(person, ()))
        points = {
            id: acted[id] + made[id] / max(1, len(directors)) * (0.5 if self._titles[id].is_show else 1)
            for id in acted.keys() | made.keys()
            if self._enough(self._titles[id], acted[id], made[id], len(actors), len(directors))
        }
        if not points:
            return None
        most = max(points.values())
        # Sequels share their people. The one with about as many ratings as this product is the likely one,
        # and when two fit equally well nobody can tell, so it is neither.
        fits = sorted((self._difference(id, product.ratings), id) for id, value in points.items() if value > most - 1e-9)
        return None if len(fits) > 1 and fits[1][0] - fits[0][0] < 1e-9 else fits[0][1]

    @staticmethod
    def _enough(title, acted, made, actors, directors):
        if title.is_show:  # each season names other directors, so the cast says more
            return acted >= 2 or (acted and made) or made >= 3
        return made and acted and directors <= 3 and (acted >= 2 or actors < 3)

    def _difference(self, id, ratings):
        nearest = min((abs(math.log((ratings + 1) / (other + 1))) for other in self._ratings.get(id, ())), default=1.5)
        return nearest - 0.05 * math.log(self._titles[id].votes + 200)


# ---------------------------------------------------------------- helpers

def simple(text):
    """"The Fresh Prince of Bel-Air" and "Fresh Prince Of Bel Air, " are the same name."""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower().replace("&", " and ").replace("'", "")
    return re.sub(r"^(the|a|an) ", "", re.sub(r"[^a-z0-9]+", " ", text).strip())


def _people(names):
    """One name each, or for discs all in one text: "Sam Worthington, Paul Bettany"."""
    return {name for text in names for name in map(simple, text.split(",")) if len(name) > 4}


def _in_common(product, title):
    """How many people of the product also made or played in the title."""
    return len((_people(product.actors) | _people(product.directors)) & (title.cast | title.crew))


def _without_brackets(name):
    """"Heat (1995) [VHS]" => "Heat", 1995"""
    name = re.sub(r"\[[^\]]*\]", " ", name)
    year = re.search(r"\(((?:19|20)\d\d)\)", name)
    name = re.sub(r"\([^)]*\)", " ", name)
    name = re.sub(r"^(.{2,60}?), (The|A|An)\b(.*)$", r"\2 \1\3", name)  # "Sopranos, The" => "The Sopranos"
    return re.sub(r"\s+", " ", name).strip(" -:"), int(year.group(1)) if year else None
