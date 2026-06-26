import { motion } from "framer-motion";
import { formatTime } from "../api.js";
import TiltCard from "./TiltCard.jsx";

function FlacBadge() {
  return (
    <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
      FLAC Lossless
    </span>
  );
}

export default function NowPlaying({
  track,
  isPlaying,
  position,
  duration,
  onPlay,
  onPause,
  onSkip,
  onSeek,
}) {
  if (!track) {
    return (
      <div className="glass flex h-full flex-col items-center justify-center rounded-3xl p-10 text-center text-white/40">
        <div className="text-5xl">🎵</div>
        <p className="mt-4">Search for a song to get started</p>
      </div>
    );
  }

  const pct = duration ? Math.min(100, (position / duration) * 100) : 0;
  const glow = "rgba(168,85,247,0.45)";

  return (
    <div className="glass flex flex-col items-center rounded-3xl p-8">
      <TiltCard glow={glow} max={12} className="mb-6 animate-float rounded-2xl">
        <div
          className="h-56 w-56 overflow-hidden rounded-2xl ring-1 ring-white/10"
          style={{ boxShadow: `0 20px 60px -10px ${glow}` }}
        >
          {track.album_art ? (
            <img
              src={track.album_art}
              alt={track.album}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/40 to-accent/40 text-6xl">
              ♪
            </div>
          )}
        </div>
      </TiltCard>

      <div className="mb-1 flex items-center gap-2">
        <FlacBadge />
      </div>
      <h2 className="text-2xl font-bold">{track.title}</h2>
      <p className="text-white/50">{track.artist}</p>

      <div className="mt-6 w-full">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={position}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          className="w-full"
          style={{
            background: `linear-gradient(90deg, #a855f7 ${pct}%, rgba(255,255,255,0.12) ${pct}%)`,
          }}
        />
        <div className="mt-1 flex justify-between text-xs text-white/40">
          <span>{formatTime(position)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-6">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={isPlaying ? onPause : onPlay}
          className="btn-glow flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-primary to-accent text-2xl"
        >
          {isPlaying ? "❚❚" : "▶"}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onSkip}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20"
          title="Skip"
        >
          ⏭
        </motion.button>
      </div>
    </div>
  );
}
