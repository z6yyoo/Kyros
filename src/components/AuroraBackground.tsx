'use client'

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000
  return x - Math.floor(x)
}

export default function AuroraBackground() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: `${seededUnit(i + 1) * 100}%`,
    top: `${seededUnit(i + 101) * 60}%`,
    delay: `${seededUnit(i + 201) * 5}s`,
    size: seededUnit(i + 301) > 0.7 ? 2 : 1,
  }))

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
