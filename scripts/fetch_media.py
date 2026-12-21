
"""
Download properly licensed bird photographs and sound recordings.

Usage from project root:

    python scripts/fetch_media.py
    python scripts/fetch_media.py --xc-key YOUR_XENO_CANTO_KEY
    python scripts/fetch_media.py --force

Files:
    frontend/media/images/
    frontend/media/audio/
    backend/data/media.json

Only verified species recordings are included.
"""

import argparse
import html
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlparse

import requests


# --------------------------------------------------
# PROJECT PATHS
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

BIRDS_FILE = PROJECT_ROOT / "backend" / "data" / "birds.json"
MEDIA_JSON = PROJECT_ROOT / "backend" / "data" / "media.json"

IMG_DIR = PROJECT_ROOT / "frontend" / "media" / "images"
AUD_DIR = PROJECT_ROOT / "frontend" / "media" / "audio"


# --------------------------------------------------
# API CONFIGURATION
# --------------------------------------------------

UA = {
    "User-Agent": (
        "RanganathittuBirdAI/1.0 "
        "(educational bird identification project; "
        "https://github.com/r14062/ranganathittu-bird-ai)"
    )
}

WIKI = "https://en.wikipedia.org/w/api.php"
COMMONS = "https://commons.wikimedia.org/w/api.php"
XENO_CANTO = "https://xeno-canto.org/api/3/recordings"

session = requests.Session()
session.headers.update(UA)


# --------------------------------------------------
# GENERAL HELPERS
# --------------------------------------------------

def load_json(path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except json.JSONDecodeError as exc:
        raise RuntimeError(
            f"Invalid JSON file: {path}"
        ) from exc


def save_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)

    temporary = path.with_suffix(path.suffix + ".tmp")

    temporary.write_text(
        json.dumps(data, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )

    temporary.replace(path)


def api(url, **params):
    params.update({
        "format": "json",
        "formatversion": 2
    })

    last_error = None

    for attempt in range(3):
        try:
            response = session.get(
                url,
                params=params,
                timeout=30
            )

            if response.status_code == 429:
                time.sleep(5 * (attempt + 1))
                continue

            response.raise_for_status()

            result = response.json()

            if "error" in result:
                print(
                    "API error:",
                    result["error"]
                )
                return result

            return result

        except requests.RequestException as exc:
            last_error = exc
            print(
                f"API attempt {attempt + 1} failed: {exc}"
            )
            time.sleep(2 * (attempt + 1))

    raise RuntimeError(
        f"API request failed: {last_error}"
    )


def strip(text):
    return html.unescape(
        re.sub(r"<[^>]+>", "", text or "")
    ).strip()


def safe_extension(url, default=".jpg"):
    extension = Path(
        urlparse(url).path
    ).suffix.lower()

    allowed = {
        ".jpg", ".jpeg", ".png", ".webp",
        ".mp3", ".wav", ".m4a", ".ogg",
        ".oga", ".flac"
    }

    return extension if extension in allowed else default


def download(url, destination):
    if not url:
        raise ValueError("Download URL is empty.")

    destination.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    response = session.get(
        url,
        headers={
            "Referer": "https://commons.wikimedia.org/"
        },
        timeout=120,
        stream=True
    )

    response.raise_for_status()

    temporary = destination.with_suffix(
        destination.suffix + ".tmp"
    )

    try:
        with temporary.open("wb") as file:
            for chunk in response.iter_content(
                chunk_size=1024 * 64
            ):
                if chunk:
                    file.write(chunk)

        if temporary.stat().st_size == 0:
            raise RuntimeError("Downloaded file is empty.")

        temporary.replace(destination)

    finally:
        if temporary.exists():
            temporary.unlink()

    time.sleep(0.5)

    return destination


# --------------------------------------------------
# WIKIMEDIA COMMONS INFORMATION
# --------------------------------------------------

def commons_info(file_title, width=None):
    params = {
        "action": "query",
        "titles": file_title,
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|mime"
    }

    if width:
        params["iiurlwidth"] = width

    result = api(COMMONS, **params)

    pages = result.get("query", {}).get("pages", [])

    if not pages:
        return None

    page = pages[0]

    if "imageinfo" not in page:
        return None

    image_info = page["imageinfo"][0]
    metadata = image_info.get("extmetadata", {})

    return {
        "title": file_title,
        "url": image_info.get("thumburl")
        or image_info.get("url"),

        "original": image_info.get("url"),

        "mime": image_info.get("mime", ""),

        "source_url": image_info.get("descriptionurl"),

        "author": strip(
            metadata.get("Artist", {}).get("value")
        ) or "Unknown",

        "license": strip(
            metadata.get("LicenseShortName", {}).get("value")
        ) or "See source",

        "license_url": metadata.get(
            "LicenseUrl", {}
        ).get("value"),

        "description": strip(
            metadata.get("ImageDescription", {}).get("value")
        )[:500],

        "categories": strip(
            metadata.get("Categories", {}).get("value")
        ),

        "provider": "Wikimedia Commons"
    }


# --------------------------------------------------
# BIRD PHOTOGRAPH DOWNLOAD
# --------------------------------------------------

def fetch_image(title, destination_stem):
    result = api(
        WIKI,
        action="query",
        titles=title,
        prop="pageimages",
        piprop="name",
        redirects=1
    )

    pages = result.get("query", {}).get("pages", [])

    if not pages:
        return None

    image_name = pages[0].get("pageimage")

    if not image_name:
        print("    No Wikipedia image found.")
        return None

    info = commons_info(
        "File:" + image_name,
        width=1200
    )

    if not info or not info.get("url"):
        print("    No Commons image information found.")
        return None

    extension = safe_extension(info["url"])

    destination = IMG_DIR / (
        destination_stem + extension
    )

    download(info["url"], destination)

    return {
        "title": info["title"],
        "source_url": info["source_url"],
        "author": info["author"],
        "license": info["license"],
        "license_url": info["license_url"],
        "provider": info["provider"],
        "local_url": f"/media/images/{destination.name}"
    }


# --------------------------------------------------
# WIKIMEDIA AUDIO SEARCH
# --------------------------------------------------

def fetch_audio_commons(scientific_name):

    result = api(
        COMMONS,
        action="query",
        list="search",
        srsearch=(
            f'"{scientific_name}" filetype:audio'
        ),
        srnamespace=6,
        srlimit=15
    )

    if "error" in result:
        print(
            "    Wikimedia audio API error:",
            result["error"]
        )
        return None

    search_results = (
        result.get("query", {}).get("search", [])
    )

    if not search_results:
        print("    No Wikimedia audio search results.")
        return None

    for hit in search_results:

        info = commons_info(hit["title"])

        if not info:
            continue

        mime = info.get("mime", "").lower()

        if not (
            mime.startswith("audio/")
            or mime == "application/ogg"
        ):
            continue

        searchable_text = " ".join([
            hit.get("title", ""),
            info.get("description", ""),
            info.get("categories", "")
        ]).lower().replace("_", " ")

        # Only accept an exact scientific-name match.
        if scientific_name.lower() not in searchable_text:
            continue

        url = info.get("original")

        if not url:
            continue

        extension = safe_extension(url, ".ogg")

        # Prefer a browser-friendly MP3 derivative when available.
        if extension not in (".mp3", ".wav", ".m4a"):
            print(
                "    Recording format:",
                extension
            )

        return info, url, extension

    return None


# --------------------------------------------------
# XENO-CANTO AUDIO SEARCH
# --------------------------------------------------

def fetch_audio_xc(scientific_name, key):

    queries = [
        f'sp:"{scientific_name}" cnt:India q:A',
        f'sp:"{scientific_name}" q:A',
        f'sp:"{scientific_name}"'
    ]

    for query in queries:

        try:
            response = session.get(
                XENO_CANTO,
                params={
                    "query": query,
                    "key": key
                },
                timeout=30
            )

            response.raise_for_status()

            data = response.json()

        except (
            requests.RequestException,
            ValueError
        ) as exc:

            print(
                "    Xeno-canto request failed:",
                exc
            )
            continue

        recordings = data.get("recordings", [])

        if not recordings:
            continue

        recording = recordings[0]

        license_url = recording.get("lic", "")

        if not license_url:
            continue

        audio_url = recording.get("file")

        if not audio_url:
            continue

        if audio_url.startswith("//"):
            audio_url = "https:" + audio_url

        return {
            "title": (
                f"XC{recording.get('id')} "
                f"{recording.get('en', '')}"
            ),

            "source_url": recording.get("url"),

            "author": recording.get("rec", "Unknown"),

            "license": (
                license_url.rstrip("/")
                .split("/licenses/")[-1]
                .upper()
                .replace("/", " ")
            ),

            "license_url": license_url,

            "provider": "Xeno-canto",

            "location": (
                f"{recording.get('loc', '')}, "
                f"{recording.get('cnt', '')}"
            )

        }, audio_url, safe_extension(audio_url, ".mp3")

    return None


# --------------------------------------------------
# MAIN MEDIA PROCESS
# --------------------------------------------------

def main():

    parser = argparse.ArgumentParser(
        description="Download bird photos and sounds."
    )

    parser.add_argument(
        "--xc-key",
        help="Optional Xeno-canto API key."
    )

    parser.add_argument(
        "--force",
        action="store_true",
        help="Download media again."
    )

    args = parser.parse_args()

    bird_data = load_json(BIRDS_FILE)

    if not bird_data:
        raise RuntimeError(
            "Bird database is empty or missing."
        )

    birds = bird_data.get("birds", [])

    if not birds:
        raise RuntimeError(
            "No birds found in birds.json."
        )

    IMG_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    AUD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    media = load_json(
        MEDIA_JSON,
        default={}
    )

    # --------------------------------------------------
    # SANCTUARY HERO IMAGE
    # --------------------------------------------------

    if args.force or not media.get("_hero", {}).get("image"):

        print("\nSanctuary photograph...")

        try:
            image = fetch_image(
                "Ranganathittu Bird Sanctuary",
                "_hero"
            )

            media["_hero"] = {
                "image": image
            }

            if image:
                print("    Sanctuary photograph downloaded.")

        except Exception as exc:
            print("    Hero image failed:", exc)

    # --------------------------------------------------
    # PROCESS EVERY BIRD
    # --------------------------------------------------

    for bird in birds:

        bird_id = bird["bird_id"]
        scientific_name = bird["scientific_name"]

        english_name = bird["names"]["en"]

        entry = media.setdefault(bird_id, {})

        print(
            f"\n{english_name} ({scientific_name})"
        )

        # PHOTO
        if args.force or not entry.get("image"):

            try:
                image = fetch_image(
                    bird.get("wiki_title") or scientific_name,
                    bird_id
                )

                entry["image"] = image

                if image:
                    print(
                        "    Photo:",
                        image["author"][:60]
                    )
                else:
                    print("    No verified photo found.")

            except Exception as exc:

                print(
                    "    Photo failed:",
                    exc
                )

        # AUDIO
        if args.force or "audio" not in entry:

            try:

                found = None

                # First try Xeno-canto if a key is supplied.
                if args.xc_key:

                    found = fetch_audio_xc(
                        scientific_name,
                        args.xc_key
                    )

                # Otherwise use Wikimedia Commons.
                if not found:

                    found = fetch_audio_commons(
                        scientific_name
                    )

                if found:

                    info, audio_url, extension = found

                    destination = AUD_DIR / (
                        bird_id + extension
                    )

                    download(
                        audio_url,
                        destination
                    )

                    keep_fields = (
                        "title",
                        "source_url",
                        "author",
                        "license",
                        "license_url",
                        "provider",
                        "location"
                    )

                    entry["audio"] = {
                        key: info[key]
                        for key in keep_fields
                        if info.get(key)
                    }

                    entry["audio"]["local_url"] = (
                        f"/media/audio/{destination.name}"
                    )

                    print(
                        "    Audio:",
                        info["provider"],
                        "-",
                        info["author"][:50]
                    )

                else:

                    entry["audio"] = None

                    print(
                        "    Audio: no verified recording found."
                    )

            except Exception as exc:

                print(
                    "    Audio failed:",
                    repr(exc)
                )

        # Save after every bird so progress is preserved.
        save_json(
            MEDIA_JSON,
            media
        )

    print("\n----------------------------------")
    print("MEDIA DOWNLOAD COMPLETED")
    print("----------------------------------")

    print(
        "Photos directory:",
        IMG_DIR
    )

    print(
        "Audio directory:",
        AUD_DIR
    )

    print(
        "Attribution file:",
        MEDIA_JSON
    )

    print(
        "\nRestart the application to load updated media."
    )


if __name__ == "__main__":

    try:
        main()

    except KeyboardInterrupt:
        print("\nDownload cancelled.")
        sys.exit(1)

    except Exception as exc:
        print("\nERROR:", exc)
        sys.exit(1)
