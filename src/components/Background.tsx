import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { backgroundKind, type BackgroundSpec } from '../lib/looks'
import type { ThemeMode } from '../lib/types'
import { AnimatedScene } from './AnimatedScene'

/** Holds the previous background until a new image has loaded, so switches crossfade instead of flashing. */
function useLoadedBackground(url: string | null): BackgroundSpec {
  const target = backgroundKind(url)
  const [shown, setShown] = useState(target)
  const key = target.value

  useEffect(() => {
    if (key === shown.value) return
    if (target.kind !== 'image') return setShown(target)
    const img = new Image()
    img.sizes = '100vw'
    if (target.srcSet) img.srcset = target.srcSet
    img.src = target.value
    img.onload = img.onerror = () => setShown(target)
    return () => {
      img.onload = img.onerror = null
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return shown
}

export function Background({ url, dim, theme }: { url: string | null; dim: number; theme: ThemeMode }) {
  const bg = useLoadedBackground(url)
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-neutral-900">
      <AnimatePresence initial={false}>
        <motion.div
          key={bg.value}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {bg.kind === 'gradient' && <div className="drift absolute -inset-[10%]" style={{ background: bg.value }} />}
          {bg.kind === 'image' && (
            <img src={bg.value} srcSet={bg.srcSet} sizes="100vw" alt="" className="h-full w-full object-cover" draggable={false} />
          )}
          {bg.kind === 'video' && (
            <video src={bg.value} className="h-full w-full object-cover" autoPlay muted loop playsInline />
          )}
          {bg.kind === 'animated' && <AnimatedScene scene={bg.scene} />}
        </motion.div>
      </AnimatePresence>
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ background: theme === 'dark' ? `rgba(8,6,14,${dim / 100})` : `rgba(255,255,255,${dim / 100})` }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.25)_100%)]" />
    </div>
  )
}
