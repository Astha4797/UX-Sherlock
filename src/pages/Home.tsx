import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Flame, Lightbulb, Check, X, MousePointerClick, FlaskConical, Wrench, ArrowRight, ShieldCheck, BookOpen, Sparkles, Zap, Target, Timer, ChevronRight } from 'lucide-react'
import { Phone } from '../components/Phone'
import { Blobs, CaseIcon } from '../components/ui'
import { CheckoutScene } from '../scenes/CheckoutScene'
import { CASES } from '../data/cases'
import { LAWS, LAW } from '../data/laws'
import { useStore } from '../lib/store'

const fadeUp = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } }


const HERO_HINTS = ['Where would a hungry shopper slow down before paying?', 'Look at the part with the most things to read.', 'Count how many choices people must make.']

function HeroCase() {
  const [picked, setPicked] = useState<string | null>(null)
  const [won, setWon] = useState(false)
  const [checked, setChecked] = useState(false)
  const [hints, setHints] = useState(0)
  const pick = (id: string) => {
    if (won) return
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
    <div className="hero-duo">
      <aside className="case-file card" aria-label="Case file 001">
        <div className="cf-top"><span className="eyebrow">Case file · 001</span><span className="live"><span className="dot" /> Open</span></div>
        <div className="cf-title">The checkout ghost</div>
        <dl className="cf-dl">
          <div><dt>Client</dt><dd>Tiffinly · food delivery</dd></div>
          <div><dt>Symptom</dt><dd>62% quit at payment</dd></div>
          <div><dt>Suspect</dt><dd>{won ? 'Payment list · Hick’s law' : 'Unknown'}</dd></div>
        </dl>
        <div className="cf-funnel" aria-label="Funnel: 1000 opened cart, 820 reached checkout, 410 picked a payment, 312 paid">
          <div className="eyebrow" style={{ marginBottom: 8 }}>Funnel · simulated</div>
          {[['Opened cart', 1000], ['Checkout', 820], ['Picked payment', 410], ['Paid', 312]].map(([l, n], i) => (
            <div className="cf-bar" key={l as string}>
              <span>{l}</span>
              <div className="cf-track"><motion.div className={`cf-fill ${i === 2 ? 'drop' : ''}`} initial={{ width: 0 }} animate={{ width: `${((n as number) / 1000) * 100}%` }} transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </div>
      </aside>
    <div className="hero-case">
      <Phone inspect={!won} picked={won || checked ? null : picked} solvedEl={won ? 'payments' : null} wrongEl={checked && !won ? picked : null} onPick={pick} label="Tiffinly checkout. Tap what's broken.">
        <CheckoutScene fixes={[]} />
      </Phone>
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
                  {state === 'selected' && (<><b style={{ fontSize: 15 }}>Selected: {PART_NAMES[picked!] ?? picked}</b><div className="muted">Tap another part to change.</div></>)}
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
    </div>
    </div>
  )
}
export default function Home() {
  const cases = useStore((s) => s.cases)
  const inProgress = CASES.find((c) => cases[c.slug] && !cases[c.slug].solved && cases[c.slug].step > 0)
  const solvedCount = CASES.filter((c) => cases[c.slug]?.solved).length

  return (
    <>
      <section className="hero hero3">
        <div className="wrap hero3-grid">
          <motion.div className="hero3-left" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <div className="eyebrow">Case-based UX training</div>
            <h1 className="h-hero hero3-title">Find what’s broken.<br />Prove the fix.</h1>
            <p className="lede hero3-lede">Real app screens with real UX problems. Spot the flaw, fix it, and test it on thousands of simulated users. You learn 15 UX laws by using them.</p>
            <div className="hero-cta hero3-cta">
              {inProgress ? (
                <Link to={`/cases/${inProgress.slug}`} className="btn btn-primary btn-lg">Continue case {inProgress.num} <ArrowRight size={18} /></Link>
              ) : (
                <Link to={solvedCount ? '/cases' : '/cases/checkout-ghost'} className="btn btn-primary btn-lg">{solvedCount ? 'Pick your next case' : 'Open case 001'} <ArrowRight size={18} /></Link>
              )}
              <Link to="/play" className="btn btn-ghost btn-lg"><Zap size={17} /> 2-minute round</Link>
            </div>
            <div className="hud-row" aria-label="What you get">
              <div><b>5</b><span>cases</span></div>
              <div><b>15</b><span>UX laws</span></div>
              <div><b>~4 min</b><span>per case</span></div>
              <div><b>Free</b><span>no sign-up</span></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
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
