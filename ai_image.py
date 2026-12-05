"""Bird photo identification with BioCLIP (Imageomics Institute), a vision model trained on the
Tree of Life-10M dataset of organism photos. Runs locally via open_clip (CPU is fine).

How it works: BioCLIP compares the photo with a text description of every candidate species and
returns the closest ones. Candidates = the sanctuary database + every species BirdNET's range model
expects near Ranganathittu (~300). A few "not a bird" labels let it say when no bird is visible.

Important: scores are relative among these candidates. A bird from far outside the region will be
forced onto the closest local species, so the UI always labels results as AI estimates.
"""
import hashlib
import io
import json
import logging
import threading

from .config import CACHE_DIR, IMAGE_MODEL

log = logging.getLogger("ai_image")

NEGATIVE_LABELS = ["a photo of a person", "a photo of a dog", "a photo of a cat", "a photo of a building",
                   "a photo of a landscape with no animals", "a photo of a plant or flower", "a photo of a fish",
                   "a photo of an insect", "a photo of a mammal", "a photo of text or a document",
                   "a photo of a vehicle", "a photo of food"]

_lock = threading.Lock()
_state: dict = {}


def _candidates() -> list[dict]:
    from . import db
    cands = {b["scientific_name"]: b["english_name"] for b in db.list_birds()}
    try:
        from .ai_sound import local_species_list
        for s in local_species_list():
            cands.setdefault(s["scientific_name"], s["common_name"])
    except Exception as e:  # BirdNET missing -> database species only
        log.warning("Using database species only for photo ID (%s)", e)
    return [{"scientific_name": k, "common_name": v} for k, v in sorted(cands.items())]


def _load():
    if _state.get("model"):
        return _state
    if _state.get("error"):
        raise RuntimeError(_state["error"])
    try:
        import open_clip
        import torch
    except ImportError:
        _state["error"] = ("The photo model is not installed. Run: pip install -r requirements-image.txt "
                           "(downloads PyTorch, about 200 MB-1 GB depending on your system).")
        raise RuntimeError(_state["error"])
    try:
        model, _, preprocess = open_clip.create_model_and_transforms(IMAGE_MODEL)
        tokenizer = open_clip.get_tokenizer(IMAGE_MODEL)
    except Exception as e:
        _state["error"] = (f"Could not load {IMAGE_MODEL}: {e}. The first run needs internet to download "
                           f"the model (about 600 MB); afterwards it works offline.")
        raise RuntimeError(_state["error"])
    model.eval()
    cands = _candidates()
    prompts = [f"a photo of {c['scientific_name']} with common name {c['common_name']}." for c in cands]
    prompts += NEGATIVE_LABELS
    key = hashlib.sha1((IMAGE_MODEL + "|".join(prompts)).encode()).hexdigest()[:16]
    cache = CACHE_DIR / f"text_emb_{key}.pt"
    if cache.exists():
        text = torch.load(cache)
    else:
        log.info("Encoding %d species names for BioCLIP (one-time, cached)...", len(prompts))
        chunks = []
        with torch.no_grad():
            for i in range(0, len(prompts), 64):
                t = model.encode_text(tokenizer(prompts[i:i + 64]))
                chunks.append(t / t.norm(dim=-1, keepdim=True))
        text = torch.cat(chunks)
        torch.save(text, cache)
    _state.update(model=model, preprocess=preprocess, text=text, cands=cands, torch=torch)
    log.info("BioCLIP ready with %d candidate species", len(cands))
    return _state


def status() -> dict:
    try:
        s = _load()
        return {"ready": True, "model": IMAGE_MODEL, "candidates": len(s["cands"])}
    except RuntimeError as e:
        return {"ready": False, "error": str(e)}


def identify(data: bytes) -> dict:
    from PIL import Image, UnidentifiedImageError
    try:
        img = Image.open(io.BytesIO(data)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        return {"status": "bad_image", "matches": []}
    with _lock:
        s = _load()
        torch = s["torch"]
        with torch.no_grad():
            f = s["model"].encode_image(s["preprocess"](img).unsqueeze(0))
            f = f / f.norm(dim=-1, keepdim=True)
            probs = (100.0 * f @ s["text"].T).softmax(dim=-1)[0]
    n = len(s["cands"])
    bird_mass = float(probs[:n].sum())
    top_neg = int(probs[n:].argmax()) if len(probs) > n else None
    if bird_mass < 0.5:
        return {"status": "no_bird", "matches": [], "bird_probability": round(bird_mass, 3),
                "detected": NEGATIVE_LABELS[top_neg].replace("a photo of ", "") if top_neg is not None else None}
    bird_probs = probs[:n] / bird_mass
    vals, idx = bird_probs.topk(min(5, n))
    matches = [{**s["cands"][int(i)], "confidence": round(float(v), 4)} for v, i in zip(vals, idx)]
    return {"status": "ok", "bird_probability": round(bird_mass, 3), "matches": matches,
            "engine": f"BioCLIP ({IMAGE_MODEL.split('/')[-1]}), {n} candidate species"}
