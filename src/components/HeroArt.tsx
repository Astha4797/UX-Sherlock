import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Wrench, FlaskConical, Check, ShoppingCart, Hand, Lightbulb, Flame, Eye } from 'lucide-react'
import { useStore } from '../lib/store'

/* ------------------------------------------------------------------ */
/* Mascot: our own detective character (a round blue "Clue")          */
/* ------------------------------------------------------------------ */
export function Mascot({ size = 200 }: { size?: number }) {
  // Original chibi boy detective. Warm tan, mustard, rust and burgundy so he
  // stands out against the Daylight blues.
  return (
    <div className="mascot" style={{ width: size, height: size * 1.25 }} aria-hidden>
      <svg viewBox="0 0 240 300" width="100%" height="100%">
        <defs>
          <pattern id="m-check" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <rect width="12" height="12" fill="#b8873c" />
            <rect width="12" height="4" fill="#5e3424" opacity="0.55" />
            <rect width="4" height="12" fill="#5e3424" opacity="0.55" />
          </pattern>
          <linearGradient id="m-coat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c8a679" />
            <stop offset="1" stopColor="#a07a52" />
          </linearGradient>
          <radialGradient id="m-skin" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#ffdcbf" />
            <stop offset="1" stopColor="#f2b48c" />
          </radialGradient>
          <radialGradient id="m-glass" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d8e7ff" stopOpacity="0.8" />
          </radialGradient>
        </defs>
        <ellipse className="m-shadow" cx="120" cy="288" rx="66" ry="8" fill="#14161c" opacity="0.1" />
        <g className="m-bob">
          {/* legs + shoes */}
          <rect x="90" y="236" width="22" height="40" rx="8" fill="#262832" />
          <rect x="128" y="236" width="22" height="40" rx="8" fill="#262832" />
          <ellipse cx="98" cy="278" rx="22" ry="10" fill="#6b3a24" />
          <ellipse cx="144" cy="278" rx="22" ry="10" fill="#6b3a24" />
          <ellipse cx="92" cy="274" rx="8" ry="3" fill="#fff" opacity="0.18" />
          <ellipse cx="138" cy="274" rx="8" ry="3" fill="#fff" opacity="0.18" />
          {/* coat */}
          <path d="M78 166h84c10 0 16 8 18 18l10 64c1 8-4 14-12 14H62c-8 0-13-6-12-14l10-64c2-10 8-18 18-18z" fill="url(#m-coat)" />
          {/* vest + shirt + tie */}
          <path d="M100 168h40l-6 66h-28z" fill="#5e1f2a" />
          <path d="M108 168h24l-12 18z" fill="#fff8ee" />
          <path d="M117 178h6l3 26-6 8-6-8z" fill="#1c2233" />
          <circle cx="120" cy="214" r="2.6" fill="#b8873c" />
          <circle cx="120" cy="226" r="2.6" fill="#b8873c" />
          <path d="M120 220c6 6 12 6 16 2" stroke="#b8873c" strokeWidth="1.6" fill="none" />
          {/* lapels */}
          <path d="M100 166l-16 6 10 28 14-22z" fill="#8f6a44" />
          <path d="M140 166l16 6-10 28-14-22z" fill="#8f6a44" />
          <path d="M66 236h108" stroke="#b07a45" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          <circle cx="92" cy="214" r="3.4" fill="#7a4a2a" />
          <circle cx="148" cy="214" r="3.4" fill="#7a4a2a" />
          {/* notebook arm (right) */}
          <path d="M162 176c12 6 18 22 16 42" stroke="#b28d62" strokeWidth="20" strokeLinecap="round" fill="none" />
          <g transform="rotate(-10 158 206)">
            <rect x="140" y="186" width="34" height="42" rx="4" fill="#3f1520" />
            <rect x="143" y="189" width="28" height="36" rx="2" fill="#5e1f2a" />
            <path d="M142 192v30" stroke="#b8873c" strokeWidth="3" strokeDasharray="3 3" />
          </g>
          <circle cx="172" cy="222" r="10" fill="url(#m-skin)" />
          {/* head */}
          <circle cx="62" cy="116" r="13" fill="url(#m-skin)" />
          <circle cx="178" cy="116" r="13" fill="url(#m-skin)" />
          <circle cx="120" cy="112" r="58" fill="url(#m-skin)" />
          {/* hair */}
          <path d="M64 104c4-22 26-36 56-36s52 14 56 36c-10-6-22-8-32-6 4 6 2 10-4 12-6-8-22-12-40-8-14 3-26 3-36 2z" fill="#4a2c1d" />
          {/* deerstalker cap */}
          <path d="M58 98c0-38 28-62 62-62s62 24 62 62c-40-10-84-10-124 0z" fill="url(#m-check)" />
          <path d="M58 98c40-10 84-10 124 0l-2 8c-38-8-82-8-120 0z" fill="#5e3424" opacity="0.85" />
          <path d="M84 102c10-10 62-10 72 0 4 6-2 12-36 12s-40-6-36-12z" fill="url(#m-check)" />
          <path d="M84 102c10-10 62-10 72 0" stroke="#5e3424" strokeWidth="2" fill="none" opacity="0.6" />
          <path d="M110 38c-8-12 4-18 10-8 6-10 18-4 10 8" stroke="#5e3424" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* face */}
          <path d="M88 104c6-4 14-4 20 0M132 104c6-4 14-4 20 0" stroke="#4a2c1d" strokeWidth="4" strokeLinecap="round" fill="none" />
          <g className="m-blink">
            <ellipse cx="98" cy="124" rx="12" ry="14" fill="#fff" />
            <ellipse cx="142" cy="124" rx="12" ry="14" fill="#fff" />
            <g className="m-look">
              <circle cx="100" cy="126" r="8.5" fill="#7a4a2a" />
              <circle cx="144" cy="126" r="8.5" fill="#7a4a2a" />
              <circle cx="100" cy="126" r="4.5" fill="#1f140e" />
              <circle cx="144" cy="126" r="4.5" fill="#1f140e" />
              <circle cx="103" cy="122" r="2.6" fill="#fff" />
              <circle cx="147" cy="122" r="2.6" fill="#fff" />
            </g>
          </g>
          <ellipse cx="120" cy="140" rx="6" ry="4.5" fill="#f0a27c" />
          <ellipse cx="82" cy="146" rx="9" ry="5.5" fill="#e59a86" opacity="0.28" />
          <ellipse cx="158" cy="146" rx="9" ry="5.5" fill="#e59a86" opacity="0.28" />
          <path d="M108 152c7 7 17 7 24 0" stroke="#7a3a22" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* magnifier arm (left) */}
          <g className="m-lens-arm">
            <path d="M78 178c-16 6-26 20-30 34" stroke="#b28d62" strokeWidth="20" strokeLinecap="round" fill="none" />
            <rect x="40" y="150" width="9" height="48" rx="4.5" fill="#6b3a24" transform="rotate(-14 44 174)" />
            <circle cx="40" cy="122" r="26" fill="url(#m-glass)" stroke="#9c7a3c" strokeWidth="7" />
            <circle cx="40" cy="122" r="26" fill="none" stroke="#8a5f12" strokeWidth="1.5" opacity="0.5" />
            <path className="m-glint" d="M26 112a16 16 0 0 1 12-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="48" cy="208" r="11" fill="url(#m-skin)" />
          </g>
        </g>
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main loop: Spot -> Fix -> Test on a tiny checkout screen            */
/* ------------------------------------------------------------------ */
const PHASES = [
  { id: 'spot', label: 'Spot', I: Search, tone: 'red', line: '10 payment choices. People freeze.' },
  { id: 'fix', label: 'Fix', I: Wrench, tone: 'amber', line: 'Show the top 3. Hide the rest.' },
  { id: 'test', label: 'Test', I: FlaskConical, tone: 'green', line: 'A/B test: more people pay.' },
] as const
const OPTS = ['UPI', 'Credit card', 'Debit card', 'Net banking', 'Wallet', 'Pay later', 'EMI']

export function FlowLoop() {
  const reduce = useStore((s) => s.reduceMotion)
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setPhase((p) => (p + 1) % 3), 3200)
    return () => clearInterval(t)
  }, [reduce])
  const p = PHASES[phase]
  const fixed = phase > 0
  const opts = fixed ? OPTS.slice(0, 3) : OPTS
  return (
    <div className="flow-card card">
      <div className="flow-steps" role="list" aria-label="What you do in a case">
        {PHASES.map((x, i) => (
          <span key={x.id} role="listitem" className={`flow-step ${i === phase ? `on ${x.tone}` : ''} ${i < phase ? 'done' : ''}`}>
            <span className="flow-step-n">{i < phase ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
            {x.label}
          </span>
        ))}
      </div>
      <div className="flow-body">
        <div className="mini-screen" aria-hidden>
          <div className="mini-top"><b>Checkout</b><span>₹349</span></div>
          <motion.div layout className={`mini-list ${phase === 0 ? 'bad' : 'good'}`} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <AnimatePresence initial={false}>
              {opts.map((o) => (
                <motion.div key={o} layout className="mini-opt" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35 }}>
                  <span className="mini-radio" />{o}
                </motion.div>
              ))}
            </AnimatePresence>
            {fixed && <motion.div layout className="mini-more" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>More options ›</motion.div>}
          </motion.div>
          <motion.div layout className="mini-pay">Pay ₹349</motion.div>
          {phase === 0 && (
            <motion.span key="lens" className="mini-lens" initial={{ x: 120, y: 160, opacity: 0 }} animate={{ x: [120, 30, 80, 60], y: [160, 70, 120, 96], opacity: 1 }} transition={{ duration: 2.2, ease: 'easeInOut' }}>
              <Search size={26} strokeWidth={2.6} />
            </motion.span>
          )}
        </div>
        <div className="flow-side">
          <AnimatePresence mode="wait">
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <span className={`tile ${p.tone} sm`}><p.I size={18} /></span>
              <p className="flow-line">{p.line}</p>
              {p.id === 'spot' && <span className="flow-tag red">Hick’s law</span>}
              {p.id === 'fix' && <span className="flow-tag amber">7 → 3 choices</span>}
              {p.id === 'test' && (
                <div className="ab">
                  <div className="ab-row"><span>A</span><div className="ab-track"><motion.div className="ab-bar old" initial={{ width: 0 }} animate={{ width: '38%' }} transition={{ duration: 0.7 }} /></div><b>38%</b></div>
                  <div className="ab-row"><span>B</span><div className="ab-track"><motion.div className="ab-bar new" initial={{ width: 0 }} animate={{ width: '71%' }} transition={{ duration: 0.9, delay: 0.2 }} /></div><b className="green-ink">71%</b></div>
                  <span className="tiny muted">Simulated data</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Two small loops: tiny button (Fitts) and hidden cart (Jakob)        */
/* ------------------------------------------------------------------ */
export function MiniLoops() {
  return (
    <div className="mini-loops">
      <div className="loop-card card">
        <div className="loop-head"><span className="tile blue sm"><Hand size={16} /></span><div><b>Tiny button</b><div className="tiny muted">Fitts’s law</div></div></div>
        <div className="loop-stage fitts" aria-hidden>
          <span className="f-btn">Book</span>
          <span className="f-cursor" />
          <span className="f-ms"><span className="f-slow">640 ms</span><span className="f-fast">180 ms</span></span>
        </div>
      </div>
      <div className="loop-card card">
        <div className="loop-head"><span className="tile violet sm"><ShoppingCart size={16} /></span><div><b>Hidden cart</b><div className="tiny muted">Jakob’s law</div></div></div>
        <div className="loop-stage jakob" aria-hidden>
          <span className="j-bar" />
          <span className="j-cart"><ShoppingCart size={14} /></span>
          <span className="j-eye" />
        </div>
      </div>
    </div>
  )
}

export const ORBIT = [
  { I: Search, color: 'var(--blue)', cls: 'o1' },
  { I: Flame, color: 'var(--red)', cls: 'o2' },
  { I: Lightbulb, color: 'var(--amber)', cls: 'o3' },
  { I: Eye, color: 'var(--violet)', cls: 'o4' },
]
