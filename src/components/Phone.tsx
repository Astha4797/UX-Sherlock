import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export type HeatPoint = { x: number; y: number; s: number; w: number } // % coords, size px, weight 0..1

type Props = {
  children: ReactNode
  inspect?: boolean
  picked?: string | null
  solvedEl?: string | null
  wrongEl?: string | null
  heat?: HeatPoint[] | null
  onPick?: (id: string) => void
  onAnyTap?: () => void
  label?: string
  className?: string
}

export function Phone({ children, inspect, picked, solvedEl, wrongEl, heat, onPick, onAnyTap, label = 'App preview', className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])

  useEffect(() => {
    const root = ref.current
    if (!root) return
    root.querySelectorAll('[data-el]').forEach((el) => {
      const id = el.getAttribute('data-el')
      el.classList.toggle('picked', !!picked && id === picked)
      el.classList.toggle('solved-el', !!solvedEl && id === solvedEl)
      el.classList.toggle('wrong-el', !!wrongEl && id === wrongEl)
    })
  })

  const handleCapture = (e: React.MouseEvent) => {
    if (!inspect) return
    const el = (e.target as HTMLElement).closest('[data-el]')
    e.preventDefault()
    e.stopPropagation()
    if (el) onPick?.(el.getAttribute('data-el')!)
  }

  const handlePointer = (e: React.PointerEvent) => {
    onAnyTap?.()
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const id = Date.now() + Math.random()
    setRipples((rs) => [...rs.slice(-4), { id, x: e.clientX - r.left, y: e.clientY - r.top }])
    window.setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 600)
  }

  return (
    <div className={`phone ${inspect ? 'inspect' : ''} ${className}`} role="group" aria-label={label}>
      <div className="phone-screen" ref={ref} onPointerDown={handlePointer} onClickCapture={handleCapture} onMouseDownCapture={inspect ? (e) => e.preventDefault() : undefined}>
        <div className="phone-notch" aria-hidden />
        <div className="phone-scroll">
          <div style={{ position: 'relative', minHeight: '100%' }}>
            {children}
            <AnimatePresence>
              {heat && (
                <motion.div className="heat-layer" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {heat.map((p, i) => (
                    <motion.span
                      key={i}
                      className="heat-spot"
                      initial={{ scale: 0.2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.35 + p.w * 0.6 }}
                      transition={{ delay: i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s,
                        background: `radial-gradient(circle, ${p.w > 0.6 ? 'rgba(239,79,76,0.95)' : p.w > 0.3 ? 'rgba(245,160,42,0.9)' : 'rgba(61,123,255,0.7)'} 0%, ${p.w > 0.6 ? 'rgba(245,180,42,0.55)' : 'rgba(61,123,255,0.25)'} 45%, rgba(255,255,255,0) 72%)`,
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        {ripples.map((r) => (
          <motion.span key={r.id} className="tap-ripple" initial={{ scale: 0.3, opacity: 0.9 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.55 }} style={{ left: r.x, top: r.y }} />
        ))}
      </div>
    </div>
  )
}

export function StatusBar() {
  return (
    <div className="statusbar" aria-hidden>
      <span>9:41</span>
      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <svg width="16" height="10" viewBox="0 0 16 10"><rect x="0" y="6" width="3" height="4" rx="1" fill="currentColor" /><rect x="4.5" y="4" width="3" height="6" rx="1" fill="currentColor" /><rect x="9" y="2" width="3" height="8" rx="1" fill="currentColor" /><rect x="13" y="0" width="3" height="10" rx="1" fill="currentColor" /></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x="0.5" y="0.5" width="18" height="10" rx="3" fill="none" stroke="currentColor" opacity="0.5" /><rect x="2" y="2" width="13" height="7" rx="1.5" fill="currentColor" /><rect x="19.5" y="3.5" width="1.8" height="4" rx="1" fill="currentColor" opacity="0.5" /></svg>
      </span>
    </div>
  )
}
