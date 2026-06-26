"""Scans the ./music folder for FLAC files and reads metadata via mutagen.

Album art is returned as a base64 data URI so the frontend can render it
directly. The library re-scans on demand (cheap for small libraries) and
also exposes a manual rescan() for a watch endpoint.
"""

from __future__ import annotations

import base64
import os
from pathlib import Path
from typing import Optional

try:
    from mutagen.flac import FLAC, Picture
    from mutagen import MutagenError
except Exception:  # pragma: no cover - mutagen missing at import time
    FLAC = None
    Picture = None
    MutagenError = Exception

MUSIC_DIR = Path(__file__).parent / "music"
SUPPORTED_EXT = {".flac"}


def _track_id(filename: str) -> str:
    return base64.urlsafe_b64encode(filename.encode()).decode().rstrip("=")


def _decode_track_id(track_id: str) -> str:
    pad = "=" * (-len(track_id) % 4)
    return base64.urlsafe_b64decode(track_id + pad).decode()


def _album_art_data_uri(audio) -> Optional[str]:
    if not audio.pictures:
        return None
    pic = audio.pictures[0]
    mime = pic.mime or "image/jpeg"
    b64 = base64.b64encode(pic.data).decode()
    return f"data:{mime};base64,{b64}"


def _parse_from_filename(filename: str) -> tuple[str, str]:
    """Fallback: 'artist - title.flac' -> (artist, title)."""
    stem = Path(filename).stem
    if " - " in stem:
        artist, title = stem.split(" - ", 1)
        return artist.strip(), title.strip()
    return "Unknown Artist", stem.strip()


def _read_track(path: Path) -> Optional[dict]:
    filename = path.name
    fallback_artist, fallback_title = _parse_from_filename(filename)

    title, artist, album, duration, art = (
        fallback_title, fallback_artist, "", 0.0, None,
    )

    if FLAC is not None:
        try:
            audio = FLAC(str(path))
            title = (audio.get("title", [fallback_title]) or [fallback_title])[0]
            artist = (audio.get("artist", [fallback_artist]) or [fallback_artist])[0]
            album = (audio.get("album", [""]) or [""])[0]
            if audio.info is not None:
                duration = float(audio.info.length)
            art = _album_art_data_uri(audio)
        except MutagenError:
            return None
        except Exception:
            # corrupt file — surface filename-based metadata anyway
            pass

    return {
        "id": _track_id(filename),
        "filename": filename,
        "title": title,
        "artist": artist,
        "album": album,
        "duration": round(duration, 2),
        "album_art": art,
        "lossless": True,
    }


class MusicLibrary:
    def __init__(self, music_dir: Path = MUSIC_DIR) -> None:
        self.music_dir = music_dir
        self.music_dir.mkdir(parents=True, exist_ok=True)
        self._tracks: dict[str, dict] = {}
        self.rescan()

    def rescan(self) -> None:
        tracks: dict[str, dict] = {}
        for entry in sorted(self.music_dir.iterdir()):
            if entry.is_file() and entry.suffix.lower() in SUPPORTED_EXT:
                track = _read_track(entry)
                if track:
                    tracks[track["id"]] = track
        self._tracks = tracks

    def list_tracks(self, *, refresh: bool = True) -> list[dict]:
        if refresh:
            self.rescan()
        return list(self._tracks.values())

    def get_track(self, track_id: str) -> Optional[dict]:
        if track_id not in self._tracks:
            self.rescan()
        return self._tracks.get(track_id)

    def resolve_path(self, filename: str) -> Optional[Path]:
        # prevent path traversal — only allow files directly in music_dir
        candidate = (self.music_dir / filename).resolve()
        if candidate.parent != self.music_dir.resolve():
            return None
        if candidate.is_file() and candidate.suffix.lower() in SUPPORTED_EXT:
            return candidate
        return None
