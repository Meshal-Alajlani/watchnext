#!/bin/sh
# The family-friendly check (run on the server; safe to run daily):
#   1. posters that haven't been checked yet go through NudeNet (check_posters.py),
#   2. then the genre and plot rules run (content_rules.php).
#     sh ~/scripts/check_posters.sh
# Needs the NudeNet environment in ~/postercheck/venv (python3 -m venv ~/postercheck/venv && ~/postercheck/venv/bin/pip install nudenet).
cd "$HOME" || exit 1
php scripts/poster_queue.php | "$HOME/postercheck/venv/bin/python" scripts/check_posters.py | php scripts/save_poster_checks.php
php scripts/content_rules.php
