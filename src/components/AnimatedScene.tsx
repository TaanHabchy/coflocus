import type { CSSProperties } from 'react'
import type { AnimatedScene as Scene } from '../lib/themes'

/** CSS-only animated background; sized in % so the same scene works full-screen and as a thumbnail. */
export function AnimatedScene({ scene, className = '' }: { scene: Scene; className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: scene.base }}>
      {scene.blobs.map((b, i) => (
        <span
          key={i}
          className="anim-blob"
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}%`,
              background: `radial-gradient(circle, ${b.color} 0, transparent 65%)`,
              mixBlendMode: scene.blend,
              animationDuration: `${b.dur}s`,
              animationDelay: `${-i * 4}s`,
              '--dx': `${b.dx}%`,
              '--dy': `${b.dy}%`,
            } as CSSProperties
          }
        />
      ))}
      {scene.stars && (
        <>
          <span className="anim-stars anim-stars-a" />
          <span className="anim-stars anim-stars-b" />
        </>
      )}
    </div>
  )
}
