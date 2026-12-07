FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libsndfile1 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt requirements-image.txt ./
RUN pip install --no-cache-dir -r requirements.txt
# Photo model (optional, comment out to keep the image small):
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir -r requirements-image.txt
COPY . .
RUN python scripts/fetch_media.py && \
    echo "===== MEDIA FILES CHECK =====" && \
    find /app -type f \( \
    -iname "*.jpg" -o \
    -iname "*.jpeg" -o \
    -iname "*.png" -o \
    -iname "*.webp" -o \
    -iname "*.mp3" -o \
    -iname "*.wav" -o \
    -iname "*.ogg" \
    \)

ENV PORT=8000
EXPOSE 8000
CMD ["sh", "-c", "uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT}"]
