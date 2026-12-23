"""Everything that comes from the internet. Each function keeps its answer in the work folder and reuses it."""
import array
import dataclasses
import gzip
import json
import time
import urllib.error
import urllib.parse
import urllib.request

AMAZON = "https://mcauleylab.ucsd.edu/public_datasets/data/amazon_2023/"
REVIEWS = AMAZON + "benchmark/5core/rating_only/Movies_and_TV.csv.gz"
PRODUCTS = AMAZON + "raw/meta_categories/meta_Movies_and_TV.jsonl.gz"
VOTES = "https://datasets.imdbws.com/title.ratings.tsv.gz"
TVMAZE = "https://api.tvmaze.com/shows?page="
WIKIDATA_SEARCH = "https://query.wikidata.org/sparql"
WIKIDATA = "https://www.wikidata.org/w/api.php"
AGENT = {"User-Agent": "movie-similarity-builder/1.0"}

LAST_REVIEW = "2023-09"
WELL_KNOWN = 1000    # votes on IMDb
CAST, CREW = 14, 12  # people kept per title: Amazon only names the first ones


@dataclasses.dataclass
class Reviews:
    """7.4 million ratings as three long lists: who, which product, how many stars."""
    person: array.array
    product: array.array
    stars: array.array
    products: list  # number => Amazon's id


@dataclasses.dataclass
class Product:
    id: str
    name: str        # empty for many Prime Video products
    department: str
    categories: str
    ratings: int
    directors: list
    actors: list
    length: str


def reviews(folder):
    numbers, names = folder / "reviews.bin", folder / "reviews.txt"
    if not names.exists():
        people, products = {}, {}
        person, product, stars = array.array("I"), array.array("I"), array.array("B")
        with _open_gzip(REVIEWS) as lines:
            next(lines)  # the column names
            for line in lines:
                who, what, rating, _ = line.split(",")
                person.append(people.setdefault(who, len(people)))
                product.append(products.setdefault(what, len(products)))
                stars.append(int(float(rating)))
        with open(numbers, "wb") as out:
            for numbers_ in (person, product, stars):
                numbers_.tofile(out)
        names.write_text("\n".join(products))
    count = numbers.stat().st_size // 9  # 4 + 4 + 1 bytes per review
    lists = array.array("I"), array.array("I"), array.array("B")
    with open(numbers, "rb") as file:
        for numbers_ in lists:
            numbers_.fromfile(file, count)
    return Reviews(*lists, names.read_text().split("\n"))


def products(folder, wanted):
    file = folder / "products.jsonl.gz"
    if not file.exists():
        with _open_gzip(PRODUCTS) as lines, gzip.open(file, "wt", encoding="utf-8") as out:
            for line in lines:
                raw = json.loads(line)
                if raw["parent_asin"] in wanted:
                    out.write(json.dumps(dataclasses.asdict(_product(raw))) + "\n")
    with gzip.open(file, "rt", encoding="utf-8") as lines:
        return [Product(**json.loads(line)) for line in lines]


def _product(raw):
    facts = raw.get("details") or {}
    facts = json.loads(facts) if isinstance(facts, str) else facts

    def names(*keys):
        return [name for key in keys for name in _as_list(facts.get(key))]

    return Product(
        id=raw["parent_asin"], name=raw.get("title") or "", department=raw.get("main_category") or "",
        categories="|".join(raw.get("categories") or []), ratings=int(raw.get("rating_number") or 0),
        directors=names("Directors") or names("Director"), actors=names("Starring", "Actors"),
        length=str(facts.get("Run time") or ""),
    )


def shows(folder):
    """The well-known shows of TVmaze that have an IMDb id, with their number of votes. Anime are left out."""
    def load():
        with _open_gzip(VOTES) as lines:
            next(lines)
            votes = {id: int(count) for id, _, count in (line.split("\t") for line in lines) if int(count) >= WELL_KNOWN}
        found = {}
        page = 0
        while (batch := _json(TVMAZE + str(page))) is not None:
            for show in batch:
                id = (show["externals"] or {}).get("imdb")
                if id in votes and "Anime" not in show["genres"]:
                    channel = show["network"] or show["webChannel"] or {}
                    found[id] = {"name": show["name"], "start": show["premiered"] or "", "votes": votes[id], "network": channel.get("name") or ""}
            page += 1
            time.sleep(0.5)  # TVmaze allows 20 calls per 10 seconds
        return found
    return _saved(folder / "shows.json", load)


def people(folder, ids):
    """Cast and directors of films and shows. @return {IMDb id: {"cast": [names], "crew": [names]}}"""
    def load():
        item_of = {}
        for batch in _batches(ids, 500):
            found = _search('SELECT ?item ?imdb WHERE { VALUES ?imdb { "' + '" "'.join(batch) + '" } ?item wdt:P345 ?imdb }')
            item_of |= {item.rsplit("/", 1)[1]: imdb for item, imdb in found}
        credits = {}
        for item, facts in _claims(list(item_of)):
            credits[item_of[item]] = {"cast": _linked(facts, "P161")[:CAST], "crew": _linked(facts, "P57", "P170")[:CREW]}
        everyone = sorted({who for credit in credits.values() for list_ in credit.values() for who in list_})
        name = {}
        for batch in _batches(everyone, 400):
            found = _search("SELECT ?who (SAMPLE(?label) AS ?name) WHERE { VALUES ?who { wd:" + " wd:".join(batch) + " } "
                            "?who rdfs:label ?label FILTER(LANG(?label) IN ('en', 'mul')) } GROUP BY ?who")
            name |= {who.rsplit("/", 1)[1]: label for who, label in found}
        return {id: {role: [name[who] for who in list_ if name.get(who)] for role, list_ in credit.items()} for id, credit in credits.items()}
    return _saved(folder / "people.json", load)


def _search(query):
    """The rows of a question in Wikidata's language SPARQL."""
    answer = _json(WIKIDATA_SEARCH, {"query": query, "format": "json"})
    return [[row[column]["value"] for column in answer["head"]["vars"]] for row in answer["results"]["bindings"]]


def _claims(items):
    for batch in _batches(items, 50):
        form = {"action": "wbgetentities", "ids": "|".join(batch), "props": "claims", "format": "json"}
        yield from _json(WIKIDATA, form)["entities"].items()


def _linked(facts, *properties):
    values = [claim["mainsnak"].get("datavalue") for name in properties for claim in facts.get("claims", {}).get(name, [])]
    return [value["value"]["id"] for value in values if value]


# ---------------------------------------------------------------- helpers

def _saved(file, load):
    if not file.exists():
        file.write_text(json.dumps(load()), encoding="utf-8")
    return json.loads(file.read_text(encoding="utf-8"))


def _batches(items, size):
    return (items[start:start + size] for start in range(0, len(items), size))


def _as_list(value):
    return value if isinstance(value, list) else [value] if value else []


def _open_gzip(url):
    return gzip.open(urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60), "rt", encoding="utf-8")


def _json(url, form=None):
    """The answer of an API, or None when there is no such page. Waits as long as it asks when it is busy."""
    data = urllib.parse.urlencode(form).encode() if form else None
    for attempt in range(1, 12):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=AGENT), timeout=75) as answer:
                return json.load(answer)
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            wait = int(error.headers.get("retry-after") or 5 * attempt)
        except (OSError, ValueError):
            wait = 5 * attempt
        time.sleep(min(wait, 120))
    raise SystemExit(f"{urllib.parse.urlparse(url).netloc} is not answering")
