import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { formatTime } from "../api.js";

// Browse + search the admin FLAC library. Click a track to add to the queue.
export default function MusicLibrary({ tracks, onAdd, onRescan }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(s) ||
        t.artist.toLowerCase().includes(s) ||
        (t.album || "").toLowerCase().includes(s)
    );
  }, [tracks, q]);

  return (
    <div className="glass flex h-full flex-col rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Library</h3>
        <button
          onClick={onRescan}
          className="text-xs text-white/40 hover:text-accent"
          title="Re-scan the music folder"
        >
          ⟳ Rescan
        </button>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search title or artist…"
        className="mb-3 w-full rounded-xl bg-white/5 px-3 py-2 text-sm outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-accent"
      />

      {tracks.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 text-center text-sm text-white/40">
          No tracks yet. Drop FLAC files into the backend's{" "}
          <code className="mx-1 rounded bg-white/10 px-1">music/</code> folder.
        </div>
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filtered.map((t) => (
            <motion.button
              key={t.id}
              whileHover={{ x: 3 }}
              onClick={() => onAdd(t.id)}
              className="group flex w-full items-center gap-3 rounded-xl bg-white/5 p-2 text-left ring-1 ring-white/10 transition hover:ring-primary/50"
            >
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-white/10">
                {t.album_art ? (
                  <img
                    src={t.album_art}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30">
                    ♪
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{t.title}</div>
                <div className="truncate text-xs text-white/40">{t.artist}</div>
              </div>
              <span className="text-xs text-white/30">
                {formatTime(t.duration)}
              </span>
              <span className="text-primary opacity-0 transition group-hover:opacity-100">
                ＋
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
