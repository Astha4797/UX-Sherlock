import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Flame, Lightbulb, Check, X, Eye, MousePointerClick, FlaskConical, Wrench, ArrowRight, ShieldCheck, BookOpen, Sparkles, Zap, Target, Timer, ChevronRight } from 'lucide-react'
import { Phone } from '../components/Phone'
import { Blobs, CaseIcon } from '../components/ui'
import { CheckoutScene } from '../scenes/CheckoutScene'
import { CASES } from '../data/cases'
import { LAWS, LAW } from '../data/laws'
import { useStore } from '../lib/store'

const fadeUp = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } }

const TILES = [
  { I: Search, color: 'var(--blue)', style: { left: 8, top: 10, '--rot': '-6deg' } },
  { I: Flame, color: 'var(--red)', style: { left: 78, top: 120, '--rot': '5deg' }, sm: true },
  { I: Lightbulb, color: 'var(--amber)', style: { left: 4, top: 220, '--rot': '4deg' } },
  { I: Check, color: 'var(--green)', style: { left: 80, top: 330, '--rot': '-5deg' }, sm: true },
  { I: Eye, color: 'var(--violet)', style: { left: 14, top: 400, '--rot': '3deg' }, sm: true },
]

const HERO_HINTS = ['Where would a hungry shopper slow down before paying?', 'Look at the part with the most things to read.', 'Count how many choices people must make.']

function HeroCase() {
  const [taps, setTaps] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [won, setWon] = useState(false)
  const [checked, setChecked] = useState(false)
  const [hints, setHints] = useState(0)
  const pick = (id: string) => {
    if (won) return
    setTaps((t) => t + 1)
    setPicked(id)
    setChecked(false)
  }
  const check = () => {
    setChecked(true)
    if (picked === 'payments') setWon(true)
  }
  const PART_NAMES: Record<string, string> = { header: 'Top bar', order: 'Order summary', coupon: 'Coupon note', payments: 'Payment options', pay: 'Pay button' }
  const wrongMsg: Record<string, string> = {
    header: 'The top bar is fine.',
    order: 'The order summary is clear.',
    coupon: 'The coupon is harmless.',
    pay: 'The button is easy to hit. People rarely get that far.',
  }
  const state = won ? 'won' : picked && checked ? 'wrong' : picked ? 'selected' : 'idle'
  return (
    <div className="hero-case">
      <div className="hero-case-label">
        <span className="live"><span className="dot" /> Live case</span>
        <span className="muted">Food app checkout · 62% quit here</span>
      </div>
      <div className="card hero-task" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {state === 'won' ? (
            <motion.div key="won" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
                <span className="tile green sm"><Check size={18} /></span>
                <div className="grow small" style={{ lineHeight: 1.4 }}>
                  <b style={{ fontSize: 15 }}>Spot on. 10 choices is too many.</b>
                  <div className="muted">That’s <b style={{ color: 'var(--ink)' }}>Hick’s law</b>. Now fix it and prove it.</div>
                </div>
              </div>
              <Link to="/cases/checkout-ghost" className="btn btn-primary btn-sm btn-block" style={{ marginTop: 10 }}>Solve the full case <ArrowRight size={16} /></Link>
            </motion.div>
          ) : (
            <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <span className={`tile sm ${state === 'wrong' ? 'red' : 'blue'}`}>{state === 'wrong' ? <X size={17} /> : <MousePointerClick size={17} />}</span>
                <div className="grow small" style={{ lineHeight: 1.4 }}>
                  {state === 'idle' && (<><b style={{ fontSize: 15 }}>Your move: tap what’s broken</b><div className="muted">Pick a part of the phone, then check your answer.</div></>)}
                  {state === 'selected' && (<><b style={{ fontSize: 15 }}>Selected: {PART_NAMES[picked!] ?? picked}</b><div className="muted">Tap another part to change it.</div></>)}
                  {state === 'wrong' && (<><b style={{ fontSize: 15, color: '#8e1f1d' }}>Not this one.</b><div className="muted">{wrongMsg[picked!] ?? ''} Tap another part.</div></>)}
                </div>
                {hints < 3 && (
                  <button className="btn btn-sm hint-btn" onClick={() => setHints((h) => h + 1)} aria-label={hints ? 'Next hint' : 'Get a hint'}>
                    <Lightbulb size={15} /> {hints ? 'More' : 'Hint'}
                  </button>
                )}
              </div>
              {hints > 0 && (
                <motion.div key={hints} className="hero-hint" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
                  <span className="mono">{['Nudge', 'Clue', 'Strong clue'][hints - 1]}</span> {HERO_HINTS[hints - 1]}
                </motion.div>
              )}
              {state === 'selected' && (
                <button className="btn btn-primary btn-sm btn-block" style={{ marginTop: 10 }} onClick={check}>Check my answer</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Phone inspect={!won} picked={won || checked ? null : picked} solvedEl={won ? 'payments' : null} wrongEl={checked && !won ? picked : null} onPick={pick} label="Tiffinly checkout. Tap what's broken.">
        <CheckoutScene fixes={[]} />
      </Phone>
      <p className="tiny muted mono" style={{ textAlign: 'center', marginTop: 8 }}>Your taps: {taps}</p>
    </div>
  )
}
export default function Home() {
  const cases = useStore((s) => s.cases)
  const inProgress = CASES.find((c) => cases[c.slug] && !cases[c.slug].solved && cases[c.slug].step > 0)
  const solvedCount = CASES.filter((c) => cases[c.slug]?.solved).length

  return (
    <>
      <section className="hero">
        <Blobs preset="morning" />
        <div className="wrap hero-grid">
          <div className="hero-rail" aria-hidden>
            {TILES.map(({ I, color, style, sm }, i) => (
              <motion.span key={i} className={`float-tile ${sm ? 'sm' : ''}`} style={style as React.CSSProperties} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.08, type: 'spring', stiffness: 260, damping: 18 }}>
                <I size={sm ? 24 : 28} color={color} strokeWidth={2.2} />
              </motion.span>
            ))}
          </div>
          <div className="hero-copy">
            <div className="hero-rail-mobile" aria-hidden>
              {TILES.map(({ I, color }, i) => (
                <span key={i} className="float-tile"><I size={22} color={color} strokeWidth={2.2} /></span>
              ))}
            </div>
            <motion.h1 className="h-hero" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
              Don’t memorise UX.<br />
              <span style={{ color: '#8a93a6' }}>Prove it.</span>
            </motion.h1>
            <motion.p className="lede" style={{ marginTop: 20 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}>
              Use broken apps. Find what’s wrong. Fix it, and test your fix. Learn UX laws by doing them.
            </motion.p>
            <motion.div className="hero-cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
              {inProgress ? (
                <Link to={`/cases/${inProgress.slug}`} className="btn btn-primary btn-lg">Continue case {inProgress.num} <ArrowRight size={18} /></Link>
              ) : (
                <Link to={solvedCount ? '/cases' : '/cases/checkout-ghost'} className="btn btn-primary btn-lg">{solvedCount ? 'Pick your next case' : 'Play the first case'} <ArrowRight size={18} /></Link>
              )}
              <Link to="/play" className="btn btn-ink btn-lg"><Zap size={18} /> 2-minute round</Link>
            </motion.div>
            <motion.div className="wrap-row" style={{ marginTop: 20 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
              <span className="pill"><span className="dot green" />Free, no sign-up</span>
              <span className="pill"><span className="dot blue" />15 UX laws</span>
              <span className="pill"><span className="dot amber" />Beginner friendly</span>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <HeroCase />
          </motion.div>
        </div>
      </section>

      {/* How a case works */}
      <section className="section">
        <div className="wrap">
          <motion.div {...fadeUp} style={{ marginBottom: 32 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>How a case works</div>
            <h2 className="h1">Four moves. About 4 minutes.</h2>
          </motion.div>
          <div className="grid-4">
            {[
              { I: Target, c: 'blue', t: 'Use the app', d: 'A real, working screen. We time you.' },
              { I: Flame, c: 'red', t: 'Check the evidence', d: 'Heatmaps, funnels and what users said.' },
              { I: Search, c: 'violet', t: 'Name the culprit', d: 'Point at what’s broken. Pick the law.' },
              { I: FlaskConical, c: 'green', t: 'Fix and test', d: 'Change the design. Run an A/B test.' },
            ].map(({ I, c, t, d }, i) => (
              <motion.div key={t} className="card card-pad lift" {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
                  <span className={`tile ${c}`}><I size={21} /></span>
                  <span className="mono muted small">0{i + 1}</span>
                </div>
                <h3 className="h3" style={{ marginBottom: 6 }}>{t}</h3>
                <p className="small muted">{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="section" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <motion.div {...fadeUp} className="row" style={{ justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Open cases</div>
              <h2 className="h1">Real apps. Hidden problems.</h2>
            </div>
            <Link to="/cases" className="btn btn-ghost">All cases <ArrowRight size={16} /></Link>
          </motion.div>
          <div className="grid-3">
            {CASES.slice(0, 3).map((c, i) => {
              const p = cases[c.slug]
              const featured = i === 0 && !p?.solved
              return (
                <motion.div key={c.slug} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                  <Link to={`/cases/${c.slug}`} className={`card case-card lift ${featured ? 'featured' : ''}`}>
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <span className={`tile sm ${featured ? '' : 'soft'}`} style={featured ? { background: 'rgba(255,255,255,0.25)' } : undefined}><CaseIcon icon={c.icon} size={18} /></span>
                      {p?.solved ? <span className="status green"><span className="dot green" />Solved</span> : p && p.step > 0 ? <span className="status amber"><span className="dot amber" />In progress</span> : <span className="status" style={{ color: featured ? '#fff' : 'var(--blue-deep)' }}><span className="dot" style={{ background: featured ? '#fff' : 'var(--blue)' }} />New</span>}
                    </div>
                    <div>
                      <div className="case-num">CASE {c.num}</div>
                      <h3 className="h3" style={{ fontSize: 22, margin: '4px 0 6px' }}>{c.title}</h3>
                      <p className="small" style={{ opacity: featured ? 0.92 : 0.75 }}>{c.mystery}</p>
                    </div>
                    <div className="row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                      <div className="wrap-row"><span className="tag">{LAW[c.law].name.replace(/’s law|'s law/, '’s')}</span><span className="tag">Rookie</span></div>
                      <span className="row" style={{ gap: 4, fontWeight: 650, fontSize: 14 }}><Timer size={15} /> {c.minutes} min</span>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Quick play + laws */}
      <section className="section" style={{ paddingTop: 24 }}>
        <div className="wrap grid-2" style={{ alignItems: 'stretch' }}>
          <motion.div className="card card-pad" {...fadeUp} style={{ position: 'relative', overflow: 'hidden' }}>
            <div className="row" style={{ marginBottom: 4 }}><Zap size={22} /><h2 className="h2" style={{ fontSize: 28 }}>Quick play</h2></div>
            <p className="muted small" style={{ marginBottom: 12 }}>No full case. Just a few minutes.</p>
            {[
              { to: '/play', I: Target, t: 'Quick round', d: '5 questions, about 2 minutes' },
              { to: '/laws', I: BookOpen, t: 'Learn a law', d: 'Short lesson, then one check' },
              { to: '/cases', I: Search, t: 'Start a new case', d: '4 to 5 minutes each' },
            ].map(({ to, I, t, d }) => (
              <Link key={t} to={to} className="list-row">
                <span className="tile soft"><I size={19} /></span>
                <span className="grow"><b style={{ display: 'block' }}>{t}</b><span className="small muted">{d}</span></span>
                <ChevronRight size={18} />
              </Link>
            ))}
          </motion.div>
          <motion.div className="card card-pad" {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
              <div className="row"><Sparkles size={22} /><h2 className="h2" style={{ fontSize: 28 }}>UX laws</h2></div>
              <Link to="/laws" className="small" style={{ fontWeight: 600 }}>See all 15</Link>
            </div>
            <div className="grid-2" style={{ gap: 18, marginTop: 8 }}>
              {LAWS.slice(0, 4).map((l, i) => (
                <Link key={l.id} to={`/laws/${l.id}`} className={`folder c${i}`}>
                  <b style={{ display: 'block', fontFamily: 'var(--font-head)', fontSize: 17 }}>{l.name}</b>
                  <span className="small muted">{l.family}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust */}
      <section className="section" style={{ paddingTop: 24 }}>
        <div className="wrap grid-3">
          {[
            { I: ShieldCheck, c: 'green', t: 'Honest numbers', d: 'All data in cases is simulated, and always labelled.' },
            { I: BookOpen, c: 'violet', t: 'Every term explained', d: 'Tap any underlined word for a plain-English clue card.' },
            { I: Wrench, c: 'amber', t: 'Free, no sign-up', d: 'No ads, no trackers. Progress saves on this device.' },
          ].map(({ I, c, t, d }, i) => (
            <motion.div key={t} className="row" style={{ alignItems: 'flex-start', gap: 14 }} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
              <span className={`tile ${c}`}><I size={20} /></span>
              <div><b>{t}</b><p className="small muted">{d}</p></div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="wrap">
          <motion.div className="card" {...fadeUp} style={{ overflow: 'hidden', padding: 'clamp(28px, 5vw, 56px)', textAlign: 'center' }}>
            <Blobs preset="sunset" />
            <div style={{ position: 'relative' }}>
              <h2 className="h1" style={{ marginBottom: 12 }}>Your first case is waiting.</h2>
              <p className="lede" style={{ margin: '0 auto 24px' }}>A food app is losing 6 in 10 shoppers at checkout. Find out why.</p>
              <Link to="/cases/checkout-ghost" className="btn btn-primary btn-lg">Start investigating <ArrowRight size={18} /></Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
