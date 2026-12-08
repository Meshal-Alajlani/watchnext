#!/usr/bin/env python3
"""Checks movie posters for nudity and revealing clothing with NudeNet (an image-detection model).

Reads JSON lines {"id", "url"} on stdin and writes JSON lines {"id", "url", "safe", "flags"} on stdout.
It never touches the database; the PHP scripts around it do (see check_posters.sh).
The result is used by the website's classroom version, which hides movies whose poster is blocked.
"""
import json
import os
import sys
import tempfile
import urllib.request

from nudenet import NudeDetector

# Body-part label -> the lowest confidence that blocks the poster. Strict on purpose:
# besides nudity, revealing clothing (covered but clearly visible chest or buttocks),
# bare bellies, sleeveless outfits and shirtless men are blocked too.
BLOCK = {
    'FEMALE_GENITALIA_EXPOSED': 0.25,
    'MALE_GENITALIA_EXPOSED': 0.25,
    'ANUS_EXPOSED': 0.25,
    'FEMALE_BREAST_EXPOSED': 0.25,
    'BUTTOCKS_EXPOSED': 0.3,
    'FEMALE_GENITALIA_COVERED': 0.35,
    'FEMALE_BREAST_COVERED': 0.35,
    'BUTTOCKS_COVERED': 0.4,
    'BELLY_EXPOSED': 0.4,
    'ARMPITS_EXPOSED': 0.45,
    'MALE_BREAST_EXPOSED': 0.45,
}


def check(detector, url):
    request = urllib.request.Request(url, headers={'User-Agent': 'WatchNext/1.0 (student project)'})
    data = urllib.request.urlopen(request, timeout=20).read()
    with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as file:
        file.write(data)
        path = file.name
    try:
        found = detector.detect(path)
    finally:
        os.unlink(path)
    hits = sorted(
        {(d['class'], round(d['score'], 2)) for d in found if d['score'] >= BLOCK.get(d['class'], 2)},
        key=lambda hit: -hit[1],
    )
    return not hits, ', '.join(f'{label} {score}' for label, score in hits)


def main():
    detector = NudeDetector()
    for line in sys.stdin:
        if not line.strip():
            continue
        item = json.loads(line)
        try:
            safe, flags = check(detector, item['url'])
        except Exception as error:  # an image that can't be loaded can't be shown either
            safe, flags = False, f'not checked: {type(error).__name__}'
        print(json.dumps({'id': item['id'], 'url': item['url'], 'safe': safe, 'flags': flags[:255]}), flush=True)


if __name__ == '__main__':
    main()
