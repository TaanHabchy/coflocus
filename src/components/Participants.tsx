import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from './ui'
import type { Member } from '../lib/types'

export function Participants({ members, selfId }: { members: Member[]; selfId: string }) {
  return (
    <div className="glass flex max-w-full items-center gap-3 rounded-full py-1.5 pr-4 pl-1.5">
      <div className="flex -space-x-2">
        <AnimatePresence initial={false}>
          {members.slice(0, 8).map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="group relative"
            >
              <Avatar name={m.name} color={m.color} />
              <div className="glass pointer-events-none absolute bottom-full left-1/2 mb-3 w-max max-w-56 -translate-x-1/2 rounded-xl px-3 py-2 text-left text-xs opacity-0 transition group-hover:opacity-100">
                <div className="font-medium text-(--fg)">
                  {m.name}
                  {m.id === selfId && <span className="text-(--fg-muted)"> (you)</span>}
                </div>
                {m.task && <div className="mt-0.5 text-(--fg-muted)">{m.task}</div>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <span className="text-sm whitespace-nowrap text-(--fg-muted)">
        {members.length <= 1 ? 'Just you in the flow' : `${members.length} in the flow`}
      </span>
    </div>
  )
}

