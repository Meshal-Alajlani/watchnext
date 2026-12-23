"""From "who liked what" to "which shows go with this title"."""
import numpy as np

FEWEST_LIKES = 8     # a title with fewer says nothing
MOST_LIKED = 300     # somebody who liked more than this rates everything
DOUBT = 3            # a pair liked by only a few people may be chance
FAME = 0.35          # how much a show's own fame is divided out: 0 = not at all, 0.5 = like cosine similarity
KEEP = 60            # shows per title


def links(likes, shows):
    """likes: title => people. Returns rows (title, likes, show, score), best show first."""
    ids = sorted((i for i in likes if len(likes[i]) >= FEWEST_LIKES), key=lambda i: (i not in shows, i))  # shows first
    show_count = sum(i in shows for i in ids)
    pairs, liked = _count_pairs([likes[i] for i in ids], show_count)

    score = pairs / (liked ** (1 - FAME))[:, None] / (liked[:show_count] ** FAME)[None, :]
    score *= pairs / (pairs + DOUBT)
    score[np.arange(show_count), np.arange(show_count)] = 0  # a show doesn't go with itself

    rows = []
    for title, likes_, line in zip(ids, liked, score):
        best = np.argsort(-line)[:KEEP]
        rows += [(title, f"{likes_:.4g}", ids[k], f"{line[k]:.4g}") for k in best if line[k] > 0]
    return rows


def _count_pairs(people_of, show_count):
    """How many people liked title x and show y, and how many liked x. Somebody who liked a lot counts less."""
    person = np.concatenate([np.fromiter(people, np.int64) for people in people_of])
    title = np.repeat(np.arange(len(people_of)), [len(people) for people in people_of])
    order = np.lexsort((title, person))
    title = title[order]
    _, first, count = np.unique(person[order], return_index=True, return_counts=True)

    pairs = np.zeros((len(people_of), show_count), np.float32)
    liked = np.full(len(people_of), 1e-9)
    for size in range(2, MOST_LIKED + 1):  # all people with the same number of likes at once: much faster
        weight = 1 / np.log2(1 + size)
        starts = first[count == size]
        for part in np.array_split(starts, len(starts) * size * size // 5_000_000 + 1):
            theirs = title[part[:, None] + np.arange(size)]  # people x their titles
            x, y = np.repeat(theirs, size, axis=1).ravel(), np.tile(theirs, (1, size)).ravel()
            to_show = y < show_count
            cell, times = np.unique(x[to_show] * show_count + y[to_show], return_counts=True)
            pairs.ravel()[cell] += times * weight
            liked += np.bincount(theirs.ravel(), minlength=len(liked)) * weight
    return pairs, liked
