#!/bin/sh
# Checks every poster that hasn't been checked yet (run on the server; safe to run daily).
#     sh ~/scripts/check_posters.sh
# Needs the NudeNet environment in ~/postercheck/venv (python3 -m venv ~/postercheck/venv && ~/postercheck/venv/bin/pip install nudenet).
cd "$HOME" || exit 1
php scripts/poster_queue.php | "$HOME/postercheck/venv/bin/python" scripts/check_posters.py | php scripts/save_poster_checks.php
