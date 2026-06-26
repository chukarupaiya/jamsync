import { AnimatePresence, motion } from "framer-motion";

// Everyone in the room. Owner gets a crown.
export default function MembersList({ members, selfName }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">In the Room</h3>
        <span className="text-xs text-white/40">{members.length}</span>
      </div>
      <ul className="space-y-2">
        <AnimatePresence>
          {members.map((m) => (
            <motion.li
              key={m.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(168,85,247,0.5), rgba(6,182,212,0.5))",
                }}
              >
                {m.name.charAt(0).toUpperCase()}
              </span>
              <span className="flex-1 truncate text-sm">
                {m.name}
                {m.name === selfName && (
                  <span className="ml-1 text-xs text-white/30">(you)</span>
                )}
              </span>
              {m.is_owner && <span title="Owner">👑</span>}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
