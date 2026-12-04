import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Wrench, FlaskConical, Check, ShoppingCart, Hand, Lightbulb, Flame, Eye } from 'lucide-react'
import { useStore } from '../lib/store'

/* ------------------------------------------------------------------ */
/* Mascot: our own detective character (a round blue "Clue")          */
/* ------------------------------------------------------------------ */
export function Mascot({ size = 220 }: { size?: number }) {
  return (
    <div className="mascot" style={{ width: size, height: size * 1.05 }} aria-hidden>
      <svg viewBox="0 0 220 230" width="100%" height="100%">
        <defs>
          <linearGradient id="m-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b91ff" />
            <stop offset="1" stopColor="#3d7bff" />
          </linearGradient>
          <linearGradient id="m-lens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#d6e6ff" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        {/* shadow */}
        <ellipse className="m-shadow" cx="104" cy="218" rx="58" ry="7" fill="#14161c" opacity="0.08" />
        <g className="m-bob">
          {/* feet */}
          <rect x="70" y="190" width="26" height="20" rx="10" fill="#2a63e6" />
          <rect x="112" y="190" width="26" height="20" rx="10" fill="#2a63e6" />
          {/* body */}
          <path d="M104 52c44 0 70 32 70 78 0 44-26 70-70 70s-70-26-70-70c0-46 26-78 70-78z" fill="url(#m-body)" />
          <ellipse cx="104" cy="160" rx="38" ry="28" fill="#ffffff" opacity="0.16" />
          {/* cap */}
          <path d="M54 88c2-32 24-48 52-48s48 16 50 46c-32-9-70-9-102 2z" fill="#f5b42a" />
          <path d="M54 88c32-11 70-11 102-2l-1 9c-32-8-68-8-100 2z" fill="#d99712" />
          <path d="M60 90c-16-1-32 4-38 11 12 5 34 2 46-5z" fill="#d99712" />
          <path d="M80 52c10-6 30-8 44-2" stroke="#ffd86b" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.8" />
          {/* eyes */}
          <g className="m-blink">
            <ellipse cx="84" cy="114" rx="15" ry="17" fill="#fff" />
            <ellipse cx="124" cy="114" rx="15" ry="17" fill="#fff" />
            <g className="m-look">
              <circle cx="87" cy="117" r="7" fill="#14161c" />
              <circle cx="127" cy="117" r="7" fill="#14161c" />
              <circle cx="89.5" cy="114" r="2.2" fill="#fff" />
              <circle cx="129.5" cy="114" r="2.2" fill="#fff" />
            </g>
          </g>
          {/* cheeks + smile */}
          <ellipse cx="68" cy="138" rx="8" ry="5" fill="#ff7ea6" opacity="0.55" />
          <ellipse cx="140" cy="138" rx="8" ry="5" fill="#ff7ea6" opacity="0.55" />
          <path d="M94 142c6 6 14 6 20 0" stroke="#14161c" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* left arm */}
          <path d="M38 140c-12 4-16 16-10 24" stroke="#2a63e6" strokeWidth="12" strokeLinecap="round" fill="none" />
          {/* right arm + magnifier */}
          <g className="m-lens-arm">
            <path d="M168 146c12-4 20-14 22-26" stroke="#2a63e6" strokeWidth="12" strokeLinecap="round" fill="none" />
            <rect x="183" y="96" width="9" height="28" rx="4.5" fill="#14161c" transform="rotate(20 187 110)" />
            <circle cx="180" cy="80" r="24" fill="url(#m-lens)" stroke="#14161c" strokeWidth="7" />
            <path className="m-glint" d="M168 72a14 14 0 0 1 10-8" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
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
