#!/usr/bin/env bash
# One-time setup on macOS / Linux. Needs Python 3.10-3.12.
set -e
cd "$(dirname "$0")"
PY=${PYTHON:-python3}
$PY -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
read -r -p "Install the photo-identification model too (about 1 GB download)? [Y/n] " IMG
if [[ ! "$IMG" =~ ^[Nn]$ ]]; then
  if [[ "$(uname)" == "Linux" ]]; then pip install torch --index-url https://download.pytorch.org/whl/cpu; fi
  pip install -r requirements-image.txt
fi
echo "Downloading licensed bird photos and recordings (needs internet, once)..."
python scripts/fetch_media.py
echo "Setup complete. Start with: ./start.sh   (or ./start.sh --https for phones)"
