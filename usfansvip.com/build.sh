#!/bin/sh
set -eu
python3 build.py --production

python3 apply_media_repairs.py
