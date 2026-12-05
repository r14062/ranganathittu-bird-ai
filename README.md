# Ranganathittu Bird Sanctuary – AI Bird Identification System

A local app that runs on your own computer. It identifies birds from their **calls** (BirdNET) or from **photos** (BioCLIP), in **English, ಕನ್ನಡ and हिन्दी**. There's no website to open and no cloud service: the AI models, the database, the photos and the recordings all live on your machine. Phones on the same Wi-Fi can use it by scanning a QR code.

| Feature | How it works |
|---|---|
| Identify by sound | Record with the browser microphone (Start / Stop / Play) or upload any audio file. The **BirdNET V2.4** model (Cornell Lab of Ornithology and TU Chemnitz) analyses it on your computer. It shows the top matches, each with its confidence score. |
| Identify by photo | Upload a photo, take one with the phone camera, or use the live camera. **BioCLIP** compares the photo with about 300 species expected around Ranganathittu and tells you if no bird is visible. |
| Database | SQLite file with 17 sanctuary birds, each with names in 3 languages, scientific name, photo, call, features, habitat, food, migration, distribution, facts and IUCN status. To add more birds, edit `backend/data/birds.json`. |
| Bird Sounds library | Plays genuine recordings with credits. Tick two or more birds to compare their calls side by side. |
| Other features | Search, category filters, favourites, recently identified birds, a quiz, visitor info, about page, contact form, sharing, QR code generator and scanner. |

**Honesty rules built in:** results are always labelled as AI estimates, never as verified identifications. Low scores show several possibilities and ask for another recording. A recording with no bird gives "no match" rather than a guess. Species with no genuine recording show "No verified recording". Every photo and recording shows its author and licence. Recordings and photos are processed in memory and never saved.

---

## 1. Requirements

- **Python 3.11 or 3.12** (download from https://www.python.org/downloads/; on Windows tick **"Add Python to PATH"**)
- About 2 GB of free disk space (1 GB of that is the optional photo model)
- Internet **once**, during setup. After that the app runs offline.

## 2. Install (one time)

**Windows:** double-click `setup.bat`
**macOS / Linux:** in a terminal, run `./setup.sh`

The setup script:
1. creates a private Python environment in `.venv`
2. installs the app and the BirdNET sound model (the model ships inside the `birdnetlib` package)
3. offers to install the photo model (PyTorch + BioCLIP, about 1 GB)
4. runs `scripts/fetch_media.py`, which downloads a licensed photo and a genuine call for each bird from Wikimedia Commons and records the attribution

> Recordings from xeno-canto are often better than Wikimedia's. To use them, get a free API key at https://xeno-canto.org (Account → API key), then run:
> `python scripts/fetch_media.py --xc-key YOUR_KEY --force`

## 3. Run

| | Windows | macOS / Linux |
|---|---|---|
| On this computer | `start.bat` | `./start.sh` |
| For phones on the same Wi-Fi | `start-for-phones.bat` | `./start.sh --https` |

The app opens at **http://localhost:8000**. The terminal also prints a QR code and the Wi-Fi link for phones.

**Why HTTPS for phones?** Browsers only allow the microphone and camera on `localhost` or on `https://` pages. `--https` creates a self-signed certificate for your computer. The first time a phone opens the link it shows a warning: tap **Advanced → Proceed**. That's expected for a local certificate. If you skip HTTPS, phones can still upload audio and photo files; only live recording and the live camera need it.

> If phones can't connect, allow Python through the Windows Firewall (Private networks) when Windows asks, and check that the phone and computer are on the same Wi-Fi network.

## 4. Run in VS Code (step by step)

1. Install **VS Code** and the **Python** extension (Microsoft).
2. **File → Open Folder…** and choose the `ranganathittu-bird-ai` folder.
3. Open a terminal (**Terminal → New Terminal**) and run the setup once:
   - Windows: `.\setup.bat`
   - macOS / Linux: `./setup.sh`
4. Press `Ctrl+Shift+P` → **Python: Select Interpreter** → choose the one inside `.venv`.
5. Open the **Run and Debug** panel (`Ctrl+Shift+D`) and pick **"Run Bird AI (localhost)"** or **"Run Bird AI (HTTPS for phones)"**, then press **F5**.
   (Or in the terminal: `python run.py`)
6. Stop with `Ctrl+C` in the terminal, or with the red stop button.

Manual setup without the scripts:
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate      macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
pip install -r requirements-image.txt   # optional photo model
python scripts/fetch_media.py
python run.py
```

## 5. Testing

The **AI engine status** line on the Sound and Photo pages shows whether each model loaded. You can also open http://localhost:8000/api/status. The API docs are at http://localhost:8000/docs.

### Sound identification
| Test | What to do | Expected result |
|---|---|---|
| Real bird call | Go to **Bird Sounds**, play the White-throated Kingfisher, Red-wattled Lapwing or Asian Koel from a phone speaker, and record it with the computer (5–15 s) | That species ranked first, with high confidence |
| Uploaded file | Download a recording of a sanctuary bird from https://xeno-canto.org (e.g. search "Halcyon smyrnensis") and upload it | Matching species with confidence |
| Silence | Record 5 s in a quiet room | "Recording seems silent" or "no bird identified" |
| Too short | Record under 1 s | "Recording is too short" |
| Talking only | Record yourself speaking | No bird match (human voice noted) |
| Location filter | Upload a non-Indian bird (e.g. a European Robin) with the "I am at Ranganathittu" box ticked, then unticked | Ticked: no confident match. Unticked: correct species |
| Microphone denied | Block the microphone when the browser asks | Clear message asking you to allow access or upload a file |

### Photo identification
| Test | What to do | Expected result |
|---|---|---|
| Sanctuary bird | Upload a clear photo of a Painted Stork, Grey Heron, etc. | Correct species first, with confidence and other possibilities |
| Not a bird | Upload a photo of a person, building or dog | "No bird detected", plus what it looks like instead |
| Bad file | Rename a .txt file to .jpg and upload it | "Could not be opened as an image" |
| Camera | On a phone over HTTPS, tap **Open Camera → Capture** | Photo is analysed |

### Command-line check (optional)
```bash
curl -F file=@bird.wav -F use_location=true http://localhost:8000/api/identify/sound
curl -F file=@bird.jpg http://localhost:8000/api/identify/image
```

## 6. Add more birds

1. Copy any entry in `backend/data/birds.json` and change the values. `bird_id` should be lowercase with dashes, `wiki_title` is the English Wikipedia article name, and `conservation_status` is the IUCN code (LC, NT, VU, EN or CR).
2. Run `python scripts/fetch_media.py` to download only the new bird's photo and call.
3. Restart the app.

BirdNET already recognises more than 6,000 species. If it hears a bird that isn't in the database, the app still shows that bird's English and scientific name, marked "Not yet in the sanctuary database".

## 7. Put it online (optional)

The app is a normal FastAPI web app, so any host that runs Python or Docker will work:

- **Docker (any VPS or Render / Railway / Fly.io):** the included `Dockerfile` runs `docker build -t bird-ai . && docker run -p 8000:8000 bird-ai`. Run `fetch_media.py` before building so the media is included. Give the host at least 2 GB of RAM if you include the photo model.
- **Render.com:** create a new Web Service from your GitHub repo with environment "Docker". Render provides HTTPS automatically, so the microphone works on phones.
- **Your own server:** `pip install -r requirements.txt && uvicorn backend.app.main:app --host 0.0.0.0 --port 8000`, behind Nginx with a Let's Encrypt certificate.

Once it's online, open the **QR Code** page from the public address, then download and print the QR code for the sanctuary entrance. The QR code always points to the address the page was opened from.

**Database online:** the local app uses SQLite. If you want a shared online database, `backend/data/supabase_schema.sql` has the same tables for Supabase/PostgreSQL. You would then point `backend/app/db.py` at it.

## 8. Project structure

```
run.py                     start the server (+ HTTPS certificate, terminal QR code)
backend/app/main.py        FastAPI routes (/api/...) + serves the web app
backend/app/ai_sound.py    BirdNET integration
backend/app/ai_image.py    BioCLIP integration
backend/app/db.py          SQLite database
backend/data/birds.json    bird information in 3 languages (edit to add birds)
backend/data/media.json    photo/audio credits (created by fetch_media.py)
scripts/fetch_media.py     downloads licensed photos and genuine recordings
frontend/                  web app (HTML/CSS/JS, no build step)
  js/i18n.js               all interface text in English, Kannada, Hindi
  js/media.js              microphone recording, WAV conversion, camera
  js/app.js                pages, routing, results, quiz, QR scanner
  vendor/jsQR.js           QR scanner library (Apache-2.0)
```

## 9. Known limitations

- **Silent birds:** storks, pelicans, ibises and darters rarely call, so sound ID suits vocal birds (kingfishers, lapwings, koels, herons, terns) much better. **Spot-billed Pelican** and **Indian Cormorant** aren't in the BirdNET model at all, so the app says they can't be identified by sound.
- **Photo scores are relative.** BioCLIP picks the closest of about 300 regional species. A bird from far away gets forced onto a lookalike, which is why the app always says "AI estimate".
- **Translations:** the Kannada and Hindi bird names and text were written for this project. Local naming varies, so ask a native-speaking naturalist to review them before public display.
- **Visitor timings and fees** aren't hard-coded because they change. The Visitor Info page points to official sources.

## Credits & licences
- BirdNET-Analyzer model: Kahl et al., Cornell Lab of Ornithology & Chemnitz University of Technology, via `birdnetlib`. The model is licensed CC BY-NC-SA 4.0, so it is **for non-commercial use**.
- BioCLIP: Stevens et al., Imageomics Institute (MIT licence)
- Photos and recordings: individual authors on Wikimedia Commons / xeno-canto, credited in the app and in `backend/data/media.json`
- jsQR: Cosmo Wolfe (Apache-2.0)
