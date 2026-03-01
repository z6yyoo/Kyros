'use client'
import { useMemo } from 'react'

export default function AuroraBackground() {
  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 60}%`,
      delay: `${Math.random() * 5}s`,
      size: Math.random() > 0.7 ? 2 : 1,
    }))
  }, [])

  return (
    <>
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-wave aurora-wave-1" />
        <div className="aurora-wave aurora-wave-2" />
        <div className="aurora-wave aurora-wave-3" />
      </div>
      <div className="stars" aria-hidden="true">
        {stars.map(s => (
          <div
            key={s.id}
            className="star"
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
              width: s.size,
              height: s.size,
            }}
          />
        ))}
      </div>
    </>
  )
}
