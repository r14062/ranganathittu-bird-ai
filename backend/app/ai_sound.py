"""Bird sound identification with BirdNET (Cornell Lab of Ornithology / Chemnitz University).

Uses the official BirdNET V2.4 model shipped inside the `birdnetlib` package, running locally.
No audio leaves the computer. Results are the model's own confidence scores - nothing is invented.
"""
import io
import logging
import sys
import threading
from datetime import date

import numpy as np

from .config import (BIRDNET_LOCATION_THRESHOLD, BIRDNET_MIN_CONF, SANCTUARY_LAT, SANCTUARY_LON)

log = logging.getLogger("ai_sound")

# BirdNET labels that are not birds. If these dominate we tell the user instead of guessing a bird.
NON_BIRD = {"Human vocal", "Human non-vocal", "Human whistle", "Dog", "Engine", "Environmental", "Fireworks",
            "Gun", "Noise", "Power tools", "Siren"}

_lock = threading.Lock()
_analyzer = None
_error: str | None = None


def _install_tflite_shim():
    """birdnetlib imports `tflite_runtime` or TensorFlow. On newer Pythons the light-weight
    runtime is published as `ai-edge-litert`; expose it under the old name."""
    try:
        import tflite_runtime.interpreter  # noqa: F401
        return
    except ImportError:
        pass
    try:
        import ai_edge_litert.interpreter as litert
        mod = type(sys)("tflite_runtime")
        mod.interpreter = litert
        sys.modules["tflite_runtime"] = mod
        sys.modules["tflite_runtime.interpreter"] = litert
    except ImportError:
        pass  # birdnetlib will fall back to full TensorFlow if it is installed


def get_analyzer():
    global _analyzer, _error
    with _lock:
        if _analyzer is None and _error is None:
            try:
                _install_tflite_shim()
                from birdnetlib.analyzer import Analyzer
                _analyzer = Analyzer()
                log.info("BirdNET model loaded")
            except Exception as e:  # pragma: no cover - depends on local install
                _error = f"BirdNET could not be loaded: {e}. Install with: pip install -r requirements.txt"
                log.error(_error)
    if _analyzer is None:
        raise RuntimeError(_error or "BirdNET unavailable")
    return _analyzer


def status() -> dict:
    try:
        get_analyzer()
        return {"ready": True, "model": "BirdNET-Analyzer GLOBAL 6K V2.4"}
    except RuntimeError as e:
        return {"ready": False, "error": str(e)}


def local_species_list() -> list[dict]:
    """Species BirdNET's range model expects at the sanctuary (any week of the year)."""
    _install_tflite_shim()
    from birdnetlib.species import SpeciesList
    return SpeciesList().return_list(lon=SANCTUARY_LON, lat=SANCTUARY_LAT, week_48=-1,
                                     threshold=BIRDNET_LOCATION_THRESHOLD)


def load_audio(data: bytes) -> tuple[np.ndarray, int]:
    """Decode WAV (what the web app sends) or any format librosa/ffmpeg can read."""
    import librosa
    import soundfile as sf
    try:
        y, sr = sf.read(io.BytesIO(data), dtype="float32", always_2d=False)
        if y.ndim > 1:
            y = y.mean(axis=1)
    except Exception:
        import tempfile, os
        with tempfile.NamedTemporaryFile(delete=False, suffix=".audio") as f:
            f.write(data)
            path = f.name
        try:
            y, sr = librosa.load(path, sr=None, mono=True)
        finally:
            os.unlink(path)  # never keep the user's recording
    if sr != 48000:
        y = librosa.resample(y, orig_sr=sr, target_sr=48000)
        sr = 48000
    return y.astype("float32"), sr


def identify(data: bytes, use_location: bool = True, sensitivity: float = 1.0) -> dict:
    analyzer = get_analyzer()  # installs the runtime shim before birdnetlib is imported
    from birdnetlib import RecordingBuffer

    y, sr = load_audio(data)
    duration = len(y) / sr
    if duration < 1.0:
        return {"status": "too_short", "duration": duration, "matches": []}
    if float(np.sqrt(np.mean(y ** 2))) < 1e-4:
        return {"status": "silent", "duration": duration, "matches": []}
    if duration < 3.0:  # BirdNET analyses 3-second windows; pad short clips with silence
        y = np.pad(y, (0, int(3.0 * sr) - len(y)))

    kwargs = dict(min_conf=BIRDNET_MIN_CONF, sensitivity=sensitivity, overlap=1.5)
    if use_location:
        kwargs.update(lat=SANCTUARY_LAT, lon=SANCTUARY_LON, date=date.today())
    with _lock:  # the TFLite interpreter is not thread-safe
        # birdnetlib keeps the last location's species list on the analyzer; clear it so an
        # unfiltered request is really unfiltered (filtered requests set it again).
        analyzer.custom_species_list = []
        rec = RecordingBuffer(analyzer, y, sr, **kwargs)
        rec.analyze()

    best: dict[str, dict] = {}
    noise: dict[str, float] = {}
    for d in rec.detections:
        if d["common_name"] in NON_BIRD or d["scientific_name"] in NON_BIRD:
            noise[d["common_name"]] = max(noise.get(d["common_name"], 0), d["confidence"])
            continue
        k = d["scientific_name"]
        if k not in best or d["confidence"] > best[k]["confidence"]:
            best[k] = {"scientific_name": k, "common_name": d["common_name"],
                       "confidence": round(float(d["confidence"]), 4),
                       "start": d["start_time"], "end": d["end_time"], "detections": 0}
        best[k]["detections"] += 1

    matches = sorted(best.values(), key=lambda m: m["confidence"], reverse=True)[:5]
    return {
        "status": "ok" if matches else "no_match",
        "duration": round(duration, 2),
        "location_filter": use_location,
        "noise": [{"label": k, "confidence": round(float(v), 3)} for k, v in noise.items()],
        "matches": matches,
        "engine": "BirdNET-Analyzer V2.4 (local)",
    }
