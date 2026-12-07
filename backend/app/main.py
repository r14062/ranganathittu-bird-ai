"""FastAPI server: JSON API under /api, and the web app (frontend/) served at /."""
import io
import logging
import socket

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app import ai_image
from app import ai_sound
from app import db
from app.config import FRONTEND_DIR, LIKELY, MAX_UPLOAD_MB, POSSIBLE

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("app")

app = FastAPI(title="Ranganathittu Bird Sanctuary - AI Bird Identification", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.on_event("startup")
def startup():
    n = db.init_db()
    log.info("Loaded %d birds into the database", n)


def lan_ips() -> list[str]:
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))  # no packet is sent; just picks the outgoing interface
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(info[4][0])
    except OSError:
        pass
    return sorted(ip for ip in ips if not ip.startswith("127."))


def band(conf: float) -> str:
    return "likely" if conf >= LIKELY else "possible" if conf >= POSSIBLE else "unlikely"


def enrich(result: dict) -> dict:
    """Attach database records (photo, names in 3 languages, facts) to model matches."""
    index = db.by_scientific()
    for m in result.get("matches", []):
        m["band"] = band(m["confidence"])
        m["bird"] = index.get(m["scientific_name"].lower())
    top = result.get("matches", [])
    if result.get("status") == "ok" and top and top[0]["confidence"] < POSSIBLE:
        result["status"] = "uncertain"
    return result


async def read_upload(f: UploadFile) -> bytes:
    data = await f.read()
    if not data:
        raise HTTPException(400, "Empty file")
    if len(data) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"File too large (max {MAX_UPLOAD_MB} MB)")
    return data


# ---------- birds ----------
@app.get("/api/birds")
def birds(q: str | None = None, category: str | None = None):
    return db.list_birds(q, category)


@app.get("/api/birds/{bird_id}")
def bird(bird_id: str):
    b = db.get_bird(bird_id)
    if not b:
        raise HTTPException(404, "Bird not found")
    return b


@app.get("/api/site")
def site():
    import json
    from config import MEDIA_JSON
    media = json.loads(MEDIA_JSON.read_text(encoding="utf-8")) if MEDIA_JSON.exists() else {}
    return {"hero": (media.get("_hero") or {}).get("image")}


# ---------- identification ----------
@app.get("/api/status")
def status():
    return {"sound": ai_sound.status(), "image": ai_image.status(), "lan_ips": lan_ips()}


@app.post("/api/identify/sound")
async def identify_sound(file: UploadFile = File(...), use_location: bool = Form(True),
                         sensitivity: float = Form(1.0)):
    data = await read_upload(file)  # processed in memory and discarded - never saved
    try:
        result = ai_sound.identify(data, use_location=use_location, sensitivity=max(0.5, min(1.5, sensitivity)))
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    except Exception as e:
        log.exception("sound analysis failed")
        raise HTTPException(422, f"Could not read this audio: {e}")
    return enrich(result)


@app.post("/api/identify/image")
async def identify_image(file: UploadFile = File(...)):
    data = await read_upload(file)
    try:
        result = ai_image.identify(data)
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    return enrich(result)


# ---------- QR ----------
@app.get("/api/qr.png")
def qr_png(url: str = Query(..., max_length=500), size: int = 10):
    import qrcode
    img = qrcode.make(url, box_size=max(4, min(size, 20)), border=2)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return Response(buf.getvalue(), media_type="image/png")


@app.get("/api/server-info")
def server_info(request: Request):
    port = request.url.port or (443 if request.url.scheme == "https" else 80)
    scheme = request.url.scheme
    return {"scheme": scheme, "port": port,
            "lan_urls": [f"{scheme}://{ip}:{port}/" for ip in lan_ips()],
            "current": str(request.base_url)}


# ---------- contact ----------
class Message(BaseModel):
    name: str = Field("", max_length=100)
    email: str = Field("", max_length=200)
    message: str = Field(..., min_length=2, max_length=4000)


@app.post("/api/contact")
def contact(m: Message):
    db.save_message(m.name, m.email, m.message)
    return {"ok": True}


@app.exception_handler(HTTPException)
async def http_error(_, exc: HTTPException):
    return JSONResponse({"error": exc.detail}, status_code=exc.status_code)


# Web app last, so /api routes win
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"

if FRONTEND_DIR.exists():
    app.mount(
        "/",
        StaticFiles(directory=str(FRONTEND_DIR), html=True),
        name="frontend"
    )
else:
    print(f"WARNING: Frontend folder not found: {FRONTEND_DIR}")
