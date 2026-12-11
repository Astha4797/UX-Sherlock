import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, ArrowRight, BookOpen, Search, ShoppingCart, TrainFront, ShoppingBasket, Wallet, FileText, Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import { GLOSSARY } from '../data/glossary'
import { getState } from '../lib/store'

/* ---------- Blobs ---------- */
export function Blobs({ preset = 'morning' }: { preset?: 'morning' | 'sunset' | 'lilac' | 'soft' }) {
  const sets: Record<string, [string, React.CSSProperties][]> = {
    morning: [
      ['sky drift', { width: 520, height: 420, left: -160, top: -120 }],
      ['butter drift2', { width: 420, height: 320, right: -80, top: -60 }],
      ['peach drift', { width: 520, height: 260, right: 120, top: 380 }],
      ['lilac drift2', { width: 420, height: 380, right: -100, top: 120 }],
    ],
    sunset: [
      ['butter drift', { width: 380, height: 300, left: -60, top: 40 }],
      ['peach drift2', { width: 420, height: 320, right: -80, bottom: -60 }],
      ['pink drift', { width: 360, height: 300, left: 200, bottom: -120 }],
    ],
    lilac: [
      ['lilac drift', { width: 460, height: 380, right: -80, top: -80 }],
      ['sky drift2', { width: 380, height: 300, left: -100, bottom: -60 }],
    ],
    soft: [
      ['sky drift', { width: 380, height: 300, left: -120, top: -80 }],
      ['butter drift2', { width: 320, height: 260, right: -60, top: 40 }],
    ],
  }
  return (
    <div className="blobs" aria-hidden>
      {sets[preset].map(([c, s], i) => (
        <span key={i} className={`blob ${c}`} style={s} />
      ))}
    </div>
  )
}

/* ---------- Case icon ---------- */
export function CaseIcon({ icon, size = 20 }: { icon: string; size?: number }) {
  const I = { cart: ShoppingCart, train: TrainFront, basket: ShoppingBasket, wallet: Wallet, form: FileText }[icon] ?? Search
  return <I size={size} />
}

/* ---------- Count up ---------- */
export function CountUp({ to, decimals = 0, duration = 1.2, suffix = '' }: { to: number; decimals?: number; duration?: number; suffix?: string }) {
  const reduce = useReducedMotion() || getState().reduceMotion
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) return setV(to)
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setV })
    return () => c.stop()
  }, [to, duration, reduce])
  return (
    <>
      {v.toFixed(decimals)}
      {suffix}
    </>
  )
}

/* ---------- Confetti ---------- */
export function celebrate() {
  if (getState().reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#3d7bff', '#1faf68', '#f5b42a', '#ef4f4c', '#8c7bff']
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors, disableForReducedMotion: true })
  window.setTimeout(() => confetti({ particleCount: 50, spread: 110, origin: { y: 0.5 }, colors, disableForReducedMotion: true }), 250)
}

/* ---------- Toast ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const t = useRef<number>(0)
  const show = useCallback((m: string) => {
    setMsg(m)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setMsg(null), 2600)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <AnimatePresence>
        {msg && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 16, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 16, x: '-50%' }}>
            <Check size={16} color="#1faf68" /> {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </ToastCtx.Provider>
  )
}

/* ---------- Sheet (dialog) ---------- */
export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="sheet"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="sheet-close" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Clue card term ---------- */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const clue = GLOSSARY[id]
  if (!clue) return <>{children}</>
  return (
    <>
      <button type="button" className="term" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children ?? clue.term.toLowerCase()}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label={`Clue card: ${clue.term}`}>
        <div className="row" style={{ marginBottom: 14 }}>
          <span className="tile violet sm"><BookOpen size={18} /></span>
          <span className="eyebrow">Clue card</span>
        </div>
        <h3 className="h2" style={{ fontSize: 28, marginBottom: 10 }}>{clue.term}</h3>
        <p style={{ fontSize: 17, color: 'var(--ink-2)' }}>{clue.def}</p>
        <div className="inner" style={{ marginTop: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Example</div>
          <p>{clue.example}</p>
        </div>
        {clue.source && <p className="tiny muted" style={{ marginTop: 12 }}>Source: {clue.source}</p>}
      </Sheet>
    </>
  )
}

export function SimLabel() {
  return (
    <Link to="/help#simulated" className="sim-label" title="How simulated data works">
      Simulated
    </Link>
  )
}

/* ---------- Corner hover: a corner blob with an arrow that floods the card on hover ---------- */
export function HoverCorner() {
  return (
    <>
      <span className="hx-fill" aria-hidden="true" />
      <span className="hx-arrow" aria-hidden="true"><ArrowRight size={16} strokeWidth={2.4} /></span>
    </>
  )
}
