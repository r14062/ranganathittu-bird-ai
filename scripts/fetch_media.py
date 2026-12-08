"""Download real, properly licensed bird photos and sound recordings - run ONCE (needs internet).

    python scripts/fetch_media.py                 # Wikimedia Commons photos + audio
    python scripts/fetch_media.py --xc-key KEY    # also use xeno-canto recordings (free key:
                                                  # https://xeno-canto.org/account  -> API key)
    python scripts/fetch_media.py --force         # re-download everything

Files go to frontend/media/, and author + licence for each file go to backend/data/media.json,
which the app shows next to every photo and recording. After this, the app works offline.

If no genuine recording is found for a species, none is used - the app says so instead of
substituting artificial audio.
"""
import argparse
import html
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote

import requests

PROJECT_ROOT = Path(__file__).resolve().parents[1]

BIRDS = json.loads(
    (PROJECT_ROOT / "backend" / "data" / "birds.json")
    .read_text(encoding="utf-8")
)["birds"]

MEDIA_JSON = PROJECT_ROOT / "backend" / "data" / "media.json"

IMG_DIR = PROJECT_ROOT / "frontend" / "media" / "images"

AUD_DIR = PROJECT_ROOT / "frontend" / "media" / "audio"
UA = {
    "User-Agent": "RanganathittuBirdAI/1.0 (educational bird identification project; https://github.com/r14062/ranganathittu-bird-ai)"
}
WIKI = "https://en.wikipedia.org/w/api.php"
COMMONS = "https://commons.wikimedia.org/w/api.php"

s = requests.Session()
s.headers.update(UA)


def api(url, **params):
    params.update(format="json", formatversion=2)
    for attempt in range(3):
        r = s.get(url, params=params, timeout=30)
        if r.status_code == 429:
            time.sleep(5 * (attempt + 1))
            continue
        r.raise_for_status()
        return r.json()
    r.raise_for_status()


def strip(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text or "")).strip()


def download(url, dest: Path):
    headers = {
        "Referer": "https://commons.wikimedia.org/"
    }

    r = s.get(url, headers=headers, timeout=120)
    r.raise_for_status()

    dest.write_bytes(r.content)
    time.sleep(0.5) # be polite to Wikimedia


def commons_info(file_title, width=None):
    p = dict(action="query", titles=file_title, prop="imageinfo|videoinfo",
             iiprop="url|extmetadata|mime", viprop="derivatives")
    if width:
        p["iiurlwidth"] = width
    page = api(COMMONS, **p)["query"]["pages"][0]
    if "imageinfo" not in page:
        return None
    ii = page["imageinfo"][0]
    md = ii.get("extmetadata", {})
    return {
        "title": file_title,
        "url": ii.get("thumburl") or ii["url"],
        "original": ii["url"],
        "mime": ii.get("mime", ""),
        "source_url": ii.get("descriptionurl"),
        "author": strip(md.get("Artist", {}).get("value")) or "Unknown",
        "license": strip(md.get("LicenseShortName", {}).get("value")) or "See source",
        "license_url": md.get("LicenseUrl", {}).get("value"),
        "description": strip(md.get("ImageDescription", {}).get("value"))[:500],
        "categories": strip(md.get("Categories", {}).get("value")),
        "derivatives": page.get("videoinfo", [{}])[0].get("derivatives", []),
        "provider": "Wikimedia Commons",
    }


def fetch_image(title, dest_stem):
    pages = api(WIKI, action="query", titles=title, prop="pageimages", piprop="name", redirects=1)["query"]["pages"]
    name = pages[0].get("pageimage") if pages else None
    if not name:
        return None
    info = commons_info("File:" + name, width=1200)
    if not info:
        return None
    ext = Path(info["url"].split("?")[0]).suffix.lower() or ".jpg"
    dest = IMG_DIR / f"{dest_stem}{ext}"
    download(info["url"], dest)
    return {k: info[k] for k in ("title", "source_url", "author", "license", "license_url", "provider")} | {
        "local_url": f"/media/images/{dest.name}"}


def fetch_audio_commons(sci):
    res = api(COMMONS, action="query", list="search", srsearch=f'"{sci}" filetype:audio', srnamespace=6, srlimit=15)
    for hit in res["query"]["search"]:
        info = commons_info(hit["title"])
        if not info or not info["mime"].startswith(("audio/", "application/ogg")):
            continue
        haystack = " ".join([hit["title"], info["description"], info["categories"]]).lower()
        if sci.lower() not in haystack.replace("_", " "):
            continue  # make sure the recording is really of this species
        url, ext = info["original"], Path(info["original"]).suffix.lower()
        if ext not in (".mp3", ".wav", ".m4a"):
            mp3 = [d for d in info["derivatives"] if d.get("type", "").startswith("audio/mpeg")]
            if mp3:  # MP3 transcodes play on every device incl. iPhone
                url, ext = mp3[0]["src"], ".mp3"
        return info, url, ext
    return None


def fetch_audio_xc(sci, key):
    for query in (f'sp:"{sci}" cnt:india q:A', f'sp:"{sci}" q:A', f'sp:"{sci}"'):
        r = s.get("https://xeno-canto.org/api/3/recordings", params={"query": query, "key": key}, timeout=30)
        if r.status_code != 200:
            print(f"    xeno-canto error {r.status_code}: {r.text[:120]}")
            return None
        recs = r.json().get("recordings", [])
        if recs:
            rec = recs[0]
            lic = rec.get("lic", "")
            return {
                "title": f"XC{rec['id']} {rec.get('en', '')} ({rec.get('type', '')})",
                "source_url": "https:" + rec["url"] if rec["url"].startswith("//") else rec["url"],
                "author": rec.get("rec", "Unknown"),
                "license": lic.rstrip("/").split("/licenses/")[-1].upper().replace("/", " ") if lic else "See source",
                "license_url": ("https:" + lic) if lic.startswith("//") else lic,
                "provider": "xeno-canto",
                "location": f"{rec.get('loc', '')}, {rec.get('cnt', '')}",
            }, rec["file"], ".mp3"
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xc-key", help="xeno-canto API key (optional)")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    AUD_DIR.mkdir(parents=True, exist_ok=True)
    media = json.loads(MEDIA_JSON.read_text(encoding="utf-8")) if MEDIA_JSON.exists() else {}

    if a.force or "_hero" not in media:
        print("Sanctuary photo...")
        try:
            media["_hero"] = {"image": fetch_image("Ranganathittu Bird Sanctuary", "_hero")}
        except Exception as e:
            print("  failed:", e)

    for b in BIRDS:
        bid, sci = b["bird_id"], b["scientific_name"]
        entry = media.setdefault(bid, {})
        print(f"{b['names']['en']} ({sci})")
        if a.force or not entry.get("image"):
            try:
                entry["image"] = fetch_image(b.get("wiki_title") or sci, bid)
                print("  photo:", entry["image"] and entry["image"]["author"][:60])
            except Exception as e:
                print("  photo failed:", e)
        if a.force or not entry.get("audio"):
            try:
                found = (fetch_audio_xc(sci, a.xc_key) if a.xc_key else None) or fetch_audio_commons(sci)
                if found:
                    info, url, ext = found
                    dest = AUD_DIR / f"{bid}{ext}"
                    download(url, dest)
                    keep = ("title", "source_url", "author", "license", "license_url", "provider", "location")
                    entry["audio"] = {k: info.get(k) for k in keep if info.get(k)} | {"local_url": f"/media/audio/{dest.name}"}
                    print("  audio:", entry["audio"]["provider"], "-", entry["audio"]["author"][:50])
                else:
                    entry["audio"] = None
                    print("  audio: no verified recording found (none will be shown)")
            except Exception as e:
                print("  audio failed:", e)
        MEDIA_JSON.write_text(json.dumps(media, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\nDone. Attribution saved to {MEDIA_JSON.relative_to(PROJECT_ROOT)}. Restart the app to load the media.")


if __name__ == "__main__":
    sys.exit(main())
