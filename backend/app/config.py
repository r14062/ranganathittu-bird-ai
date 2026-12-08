"""Central settings. Override any value with an environment variable of the same name."""

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

BACKEND = ROOT / "backend"
DATA_DIR = BACKEND / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

FRONTEND_DIR = ROOT / "frontend"
MEDIA_DIR = FRONTEND_DIR / "media"

CACHE_DIR = BACKEND / "cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)

BIRDS_JSON = DATA_DIR / "birds.json"
MEDIA_JSON = DATA_DIR / "media.json"

DB_PATH = Path(os.getenv("DB_PATH", str(DATA_DIR / "sanctuary.db")))

# Ranganathittu Bird Sanctuary
SANCTUARY_LAT = float(os.getenv("SANCTUARY_LAT", "12.4244"))
SANCTUARY_LON = float(os.getenv("SANCTUARY_LON", "76.6575"))

BIRDNET_MIN_CONF = float(os.getenv("BIRDNET_MIN_CONF", "0.10"))
BIRDNET_LOCATION_THRESHOLD = float(os.getenv("BIRDNET_LOCATION_THRESHOLD", "0.03"))

IMAGE_MODEL = os.getenv("IMAGE_MODEL", "hf-hub:imageomics/bioclip")

LIKELY = float(os.getenv("CONF_LIKELY", "0.60"))
POSSIBLE = float(os.getenv("CONF_POSSIBLE", "0.25"))

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "25"))
