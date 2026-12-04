import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X, Lightbulb, Check, AlertTriangle, Target, Flame, MessageSquareQuote, BarChart3, Undo2, RotateCcw, FlaskConical,
  ArrowRight, ArrowLeft, Share2, Repeat, Star, Lock, Sparkles, Eye, Timer, MousePointerClick, ChevronRight,
} from 'lucide-react'
import { bestPossible, fixScore, relativeLift, CASES, caseBySlug, simulate, isRankUnlocked, RANK_NAMES, type CaseDef } from '../data/cases'
import { LAW } from '../data/laws'
import { Phone } from '../components/Phone'
import { Blobs, CaseIcon, CountUp, SimLabel, Term, celebrate, useToast } from '../components/ui'
import { addMastery, addXp, blankCase, markActive, updateCase, useStore, type CaseProgress } from '../lib/store'

const STEPS = ['Scene', 'Evidence', 'Culprit', 'Fix', 'Test']
const HINT_LEVELS = ['Nudge', 'Clue', 'Strong clue']

export default function CasePlayer() {
  const { slug = '' } = useParams()
  const c = caseBySlug(slug)
  const allCases = useStore((s) => s.cases)
  const roundBest = useStore((s) => s.rounds.best)
  if (!c) return <NotFoundCase />
  const solved = new Set(Object.entries(allCases).filter(([, p]) => p.solved).map(([k]) => k))
  if (!isRankUnlocked(c.rank, solved, roundBest)) return <LockedCase c={c} />
  return <Player key={c.slug} c={c} />
}

function Player({ c }: { c: CaseDef }) {
  const nav = useNavigate()
  const toast = useToast()
  const p: CaseProgress = useStore((s) => s.cases[c.slug]) ?? blankCase()
  const step = p.step
  const law = LAW[c.law]

  useEffect(() => {
    markActive()
    document.title = `${c.title} · UX Sherlock`
    window.scrollTo(0, 0)
    return () => {
      document.title = "UX Sherlock · Don't memorise UX. Prove it."
    }
  }, [c])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const reached = Math.max(p.maxStep ?? p.step, p.step)
  const go = (s: number, extra: Partial<CaseProgress> = {}) => updateCase(c.slug, (cur) => ({ step: s, maxStep: Math.max(cur.maxStep ?? cur.step, cur.step, s), ...extra }))

  const leave = () => {
    toast('Progress saved. Pick up any time.')
    nav('/cases')
  }

  return (
    <div className="player">
      <Blobs preset={step === 5 ? 'sunset' : 'soft'} />
      <div className="player-top">
        <div className="wrap player-top-inner">
          <button className="btn btn-ghost btn-sm" onClick={leave} aria-label="Leave case">
            <X size={17} /> <span className="hide-sm">Leave</span>
          </button>
          <div className="steps" aria-label={`Step ${Math.min(step + 1, 5)} of 5`}>
            {STEPS.map((s, i) => (
              <button key={s} type="button" disabled={i > reached || i === step} onClick={() => go(i)} className={`step-pill ${i === step ? 'current' : i < reached || (i === reached && step === 5) ? 'done' : ''}`} aria-current={i === step ? 'step' : undefined} title={i <= reached && i !== step ? `Go back to ${s}` : undefined}>
                <span className="num">{i !== step && (i < reached || step === 5) ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
                {s}
              </button>
            ))}
          </div>
          <div className="step-compact">
            <div className="step-bars" aria-hidden>
              {STEPS.map((s, i) => <span key={s} className={i < step ? 'done' : i === step ? 'current' : ''} />)}
            </div>
            <span>{step < 5 ? `${step + 1}/5 · ${STEPS[step]}` : 'Solved'}</span>
          </div>
          <span className="tag hide-sm" style={{ background: '#fff' }}>Case {c.num}</span>
        </div>
      </div>

      <div className="wrap" style={{ position: 'relative', zIndex: 1, flex: 1, width: '100%' }}>
        {step === 5 ? (
          <Report c={c} p={p} />
        ) : (
          <div className="player-grid">
            <div className="player-phone">
              <StagePhone c={c} p={p} />
            </div>
            <div>
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                  {step === 0 && <SceneStep c={c} p={p} onNext={() => go(1)} />}
                  {step === 1 && <EvidenceStep c={c} p={p} onNext={() => go(2)} />}
                  {step === 2 && <CulpritStep c={c} p={p} onNext={() => go(3)} />}
                  {step === 3 && <FixStep c={c} p={p} onNext={() => go(4)} />}
                  {step === 4 && <TestStep c={c} p={p} lawName={law.name} />}
                </motion.div>
              </AnimatePresence>
              {step > 0 && (
                <button className="btn btn-ghost back-btn" onClick={() => go(step - 1)}>
                  <ArrowLeft size={17} /> Back to {STEPS[step - 1].toLowerCase()}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------- shared phone stage, driven by a tiny event bus -------- */
type StageState = { task?: string; locked?: boolean; inspect?: boolean; picked?: string | null; solved?: string | null; heat?: boolean; fixes?: string[]; key?: number }
const stageListeners = new Set<(s: StageState) => void>()
const sceneEvents = new Set<(e: string) => void>()
let stageState: StageState = {}
function setStage(s: StageState) {
  stageState = s
  stageListeners.forEach((l) => l(s))
}
let pickHandler: ((id: string) => void) | null = null
let startHandler: (() => void) | null = null

function StagePhone({ c }: { c: CaseDef; p: CaseProgress }) {
  const [s, setS] = useState<StageState>(stageState)
  useEffect(() => {
    stageListeners.add(setS)
    return () => {
      stageListeners.delete(setS)
    }
  }, [])
  const Scene = c.Scene
  return (
    <>
      <div className="row" style={{ justifyContent: 'center', marginBottom: 12, gap: 8 }}>
        <span className="tile sm violet"><CaseIcon icon={c.icon} size={16} /></span>
        <span className="small"><b>{c.app}</b> <span className="muted">· {c.appKind}</span></span>
      </div>
      <div style={{ position: 'relative', maxWidth: 340, margin: '0 auto' }}>
      <Phone
        inspect={s.inspect}
        picked={s.picked}
        solvedEl={s.solved}
        heat={s.heat ? c.evidence.heat : null}
        onPick={(id) => pickHandler?.(id)}
        label={`${c.app} app. ${s.inspect ? 'Tap a part of the screen to select it.' : 'Use it like a real app.'}`}
      >
        <Scene key={`${s.key ?? 0}-${(s.fixes ?? []).join(',')}`} fixes={s.fixes ?? []} onEvent={(e) => sceneEvents.forEach((l) => l(e))} />
      </Phone>
      <AnimatePresence>
        {s.locked && (
          <motion.div className="phone-gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="gate-card">
              <span className="tile blue lg" style={{ margin: '0 auto' }}><Timer size={26} /></span>
              <span className="eyebrow">Your task</span>
              <b style={{ fontSize: 17, fontFamily: 'var(--font-head)', lineHeight: 1.3 }}>{s.task ?? c.task}</b>
              <span className="tiny muted">The timer starts when you press Start.</span>
              <button className="btn btn-primary btn-block" onClick={() => startHandler?.()} autoFocus>Start <ArrowRight size={16} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
      {s.inspect && <p className="small muted" style={{ textAlign: 'center', marginTop: 10 }}><MousePointerClick size={14} style={{ display: 'inline', verticalAlign: -2 }} /> Tap the part that’s broken</p>}
    </>
  )
}

function useSceneEvents(fn: (e: string) => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    const l = (e: string) => ref.current(e)
    sceneEvents.add(l)
    return () => {
      sceneEvents.delete(l)
    }
  }, [])
}

/* -------- Sherlock hints -------- */
function Sherlock({ c, p, stepKey, intro }: { c: CaseDef; p: CaseProgress; stepKey: 0 | 1 | 2 | 3 | 4; intro?: string }) {
  const used = p.hints[stepKey] ?? 0
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    setIdle(false)
    const t = window.setTimeout(() => setIdle(true), 30000)
    return () => clearTimeout(t)
  }, [stepKey, used])
  const ask = () => updateCase(c.slug, (cur) => ({ hints: { ...cur.hints, [stepKey]: Math.min(3, (cur.hints[stepKey] ?? 0) + 1) } }))
  const hints = c.hints[stepKey]
  return (
    <div className="sherlock" aria-live="polite">
      <div className="sherlock-head">
        <span className="tile violet sm"><Eye size={18} /></span>
        <div className="grow">
          <b style={{ fontFamily: 'var(--font-head)' }}>Sherlock</b>
          <div className="tiny muted">{used === 0 ? intro ?? 'Stuck? Ask for a small hint. Each one costs 10 points.' : `${used} of 3 hints used`}</div>
        </div>
        {used < 3 && (
          <button className={`btn btn-violet btn-sm ${idle && used === 0 ? 'nudge-pulse' : ''}`} onClick={ask}>
            <Lightbulb size={15} /> {used === 0 ? 'Ask for a hint' : 'Next hint'}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {hints.slice(0, used).map((h, i) => (
          <motion.div key={i} className="hint" initial={{ opacity: 0, height: 0, marginTop: 0 }} animate={{ opacity: 1, height: 'auto', marginTop: 10 }}>
            <span className="lvl">{HINT_LEVELS[i]}</span>
            {h}
          </motion.div>
        ))}
      </AnimatePresence>
      {used === 3 && <p className="tiny muted" style={{ marginTop: 10 }}>That’s all Sherlock will say. The answer is yours to find.</p>}
    </div>
  )
}

function PanelHead({ c, eyebrow, title }: { c: CaseDef; eyebrow: string; title: string }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div className="eyebrow" style={{ marginBottom: 8 }}>Case {c.num} · {RANK_NAMES[c.rank]} · {eyebrow}</div>
      <h2>{title}</h2>
    </div>
  )
}

/* -------- Step 1: Scene -------- */
function SceneStep({ c, p, onNext }: { c: CaseDef; p: CaseProgress; onNext: () => void }) {
  const start = useRef(0)
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState<number | null>(null)
  const [extra, setExtra] = useState(0)
  const [late, setLate] = useState(false)
  useEffect(() => {
    setStage({ fixes: [], key: Date.now(), locked: true, task: c.task })
  }, [])
  const begin = () => {
    setStage({ fixes: [], key: Date.now(), locked: false })
    start.current = performance.now()
    setStarted(true)
  }
  useEffect(() => {
    startHandler = begin
    return () => {
      startHandler = null
    }
  })
  useEffect(() => {
    if (!started) return
    const t = window.setTimeout(() => setLate(true), 15000)
    return () => clearTimeout(t)
  }, [started])
  useSceneEvents((e) => {
    if (!started) return
    if (e === 'extra-tap') setExtra((n) => n + 1)
    if (e === 'done' && done === null) {
      const ms = performance.now() - start.current
      setDone(ms)
      updateCase(c.slug, { beforeMs: Math.round(ms) })
    }
  })
  useEffect(() => {
    if (done !== null && c.measure === 'extra') updateCase(c.slug, { beforeExtra: extra })
  }, [done, extra, c])

  return (
    <div className="card panel">
      <PanelHead c={c} eyebrow="Step 1 of 5" title={c.title} />
      <div className="stack" style={{ gap: 12 }}>
        <div className="mystery"><AlertTriangle size={20} style={{ flex: 'none' }} /> {c.mystery}</div>
        <div className="task">
          <Target size={20} style={{ flex: 'none', marginTop: 1 }} />
          <div>
            <b>Your task:</b> {c.task}
            <div className="small" style={{ opacity: 0.8, marginTop: 2 }}>Use the phone like a real customer. We’ll time you from the moment you press Start.</div>
          </div>
        </div>
        {started && done === null && <LiveTimer from={start.current} />}
        <AnimatePresence>
          {done !== null && (
            <motion.div className="feedback good" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Timer size={20} style={{ flex: 'none' }} />
              <div>
                <b>Done in {(done / 1000).toFixed(1)} s{c.measure === 'extra' ? `, with ${extra} extra tap${extra === 1 ? '' : 's'} on Pay` : ''}.</b> That’s your own evidence. Did anything slow you down?
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Sherlock c={c} p={p} stepKey={0} intro="Just play. Ask if you want a pointer." />
      </div>
      <div className="sticky-cta stack" style={{ gap: 8 }}>
        {!started && (p.maxStep ?? 0) < 1 ? (
          <p className="small muted" style={{ textAlign: 'center' }}><Timer size={14} style={{ display: 'inline', verticalAlign: -2 }} /> Read your task, then press <b>Start</b> on the phone.</p>
        ) : (
        <button className="btn btn-primary btn-lg btn-block" disabled={done === null && !late && (p.maxStep ?? 0) < 1} onClick={onNext}>
          Next: check the evidence <ArrowRight size={18} />
        </button>
        )}
        {done === null && late && <p className="tiny muted" style={{ textAlign: 'center' }}>Can’t finish? That’s a clue too. You can go on.</p>}
        {started && done === null && !late && <p className="tiny muted" style={{ textAlign: 'center' }}>Finish the task on the phone to go on.</p>}
      </div>
    </div>
  )
}

function LiveTimer({ from }: { from: number }) {
  const [now, setNow] = useState(performance.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(performance.now()), 100)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="row small" style={{ gap: 8, fontWeight: 600 }} aria-live="off">
      <span className="dot red" /> Timer running <span className="mono">{((now - from) / 1000).toFixed(1)} s</span>
    </div>
  )
}

/* -------- Step 2: Evidence -------- */
function EvidenceStep({ c, p, onNext }: { c: CaseDef; p: CaseProgress; onNext: () => void }) {
  const [tab, setTab] = useState<'heat' | 'funnel' | 'quotes' | null>(null)
  const seen = p.evidenceSeen
  useEffect(() => {
    setStage({ fixes: [], heat: tab === 'heat', key: 1 })
  }, [tab])
  const open = (t: 'heat' | 'funnel' | 'quotes') => {
    setTab(t)
    if (!seen.includes(t)) updateCase(c.slug, { evidenceSeen: [...seen, t] })
  }
  const max = c.evidence.funnel[0].n
  let dropIdx = 1
  let dropMax = 0
  c.evidence.funnel.forEach((f, i) => {
    if (i === 0) return
    const d = c.evidence.funnel[i - 1].n - f.n
    if (d > dropMax) {
      dropMax = d
      dropIdx = i
    }
  })
  const tabs = [
    { id: 'heat' as const, label: 'Heatmap', I: Flame },
    { id: 'funnel' as const, label: 'Funnel', I: BarChart3 },
    { id: 'quotes' as const, label: 'Users said', I: MessageSquareQuote },
  ]
  return (
    <div className="card panel">
      <PanelHead c={c} eyebrow="Step 2 of 5" title="Check the evidence" />
      <p className="muted" style={{ marginBottom: 16 }}>
        Open at least one tool. Real teams use a <Term id="heatmap" />, a <Term id="funnel" /> and user quotes to find problems.
      </p>
      <div className="tabs" role="tablist">
        {tabs.map(({ id, label, I }) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => open(id)}>
            <I size={16} /> {label} {seen.includes(id) && <span className="seen" aria-label="seen" />}
          </button>
        ))}
      </div>
      <div style={{ minHeight: 200, marginTop: 16 }} role="tabpanel">
        {!tab && (
          <div className="inner" style={{ textAlign: 'center', padding: 32 }}>
            <p className="muted">Pick a tool above to start investigating.</p>
          </div>
        )}
        {tab === 'heat' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stack" style={{ gap: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>Where 1,000 people tapped</b><SimLabel /></div>
            <p>{c.evidence.heatSummary}</p>
            <p className="small muted">Look at the phone: warm colours mean many taps.</p>
          </motion.div>
        )}
        {tab === 'funnel' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>How many make it through each step</b><SimLabel /></div>
            {c.evidence.funnel.map((f, i) => (
              <div key={f.label} className="funnel-row">
                <span className="small">{f.label}</span>
                <div style={{ background: 'var(--mist)', borderRadius: 8 }}>
                  <motion.div className={`funnel-bar ${i === dropIdx ? 'drop' : ''}`} initial={{ scaleX: 0 }} animate={{ scaleX: f.n / max }} transition={{ delay: i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
                </div>
                <b className="small" style={{ textAlign: 'right' }}>{f.n.toLocaleString('en-IN')}</b>
              </div>
            ))}
            <div className="feedback bad small" style={{ marginTop: 4 }}><AlertTriangle size={16} style={{ flex: 'none', marginTop: 2 }} /><div>Biggest <Term id="dropoff">drop-off</Term>: {c.evidence.funnelNote}</div></div>
          </motion.div>
        )}
        {tab === 'quotes' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>What people said</b><SimLabel /></div>
            {c.evidence.quotes.map((q, i) => (
              <motion.blockquote key={i} className="quote" style={{ margin: 0 }} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                “{q.text}”
                <footer>{q.who}</footer>
              </motion.blockquote>
            ))}
          </motion.div>
        )}
      </div>
      <div style={{ marginTop: 16 }}><Sherlock c={c} p={p} stepKey={1} /></div>
      <div className="sticky-cta">
        <button className="btn btn-primary btn-lg btn-block" disabled={seen.length === 0} onClick={onNext}>
          Next: name the culprit <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}

/* -------- Step 3: Culprit -------- */
function CulpritStep({ c, p, onNext }: { c: CaseDef; p: CaseProgress; onNext: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [law, setLaw] = useState<string | null>(null)
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null)
  const [solved, setSolved] = useState((p.maxStep ?? p.step) > 2)
  const busy = useRef(false)

  useEffect(() => {
    pickHandler = (id) => {
      if (solved) return
      setPicked(id)
      setFb(null)
    }
    return () => {
      pickHandler = null
    }
  }, [solved])
  useEffect(() => {
    setStage({ fixes: [], inspect: !solved, picked: solved ? null : picked, solved: solved ? c.culprit[0] : null, key: 2 })
  }, [picked, solved, c])

  const win = (assisted: boolean) => {
    setSolved(true)
    setPicked(c.culprit[0])
    setLaw(c.law)
    if (assisted) updateCase(c.slug, { assisted: true })
    addMastery(c.law, 1)
  }

  const submit = () => {
    if (busy.current || !picked || !law) return
    busy.current = true
    window.setTimeout(() => (busy.current = false), 600)
    const elOk = c.culprit.includes(picked)
    const lawOk = law === c.law
    if (elOk && lawOk) {
      setFb({ ok: true, text: '' })
      win(false)
      return
    }
    updateCase(c.slug, (cur) => ({ culpritWrong: cur.culpritWrong + 1 }))
    const el = c.elements.find((e) => e.id === picked)
    if (!elOk) setFb({ ok: false, text: el?.why ?? 'Not this one. Look again at the evidence.' })
    else setFb({ ok: false, text: `Right part of the screen! But not ${LAW[law as keyof typeof LAW].name}. ${c.lawWrong[law as keyof typeof c.lawWrong] ?? ''}` })
  }

  const missing = !picked && !law ? 'Tap the broken part on the phone, then pick a law.' : !picked ? 'Now tap the broken part on the phone.' : !law ? 'Now pick the law it breaks.' : ''

  return (
    <div className="card panel">
      <PanelHead c={c} eyebrow="Step 3 of 5" title={solved ? 'Culprit found' : 'Name the culprit'} />
      {!solved ? (
        <div className="stack" style={{ gap: 18 }}>
          <div>
            <div className="h3" style={{ fontSize: 17, marginBottom: 8 }}>1. What’s broken?</div>
            <p className="small muted" style={{ marginBottom: 8 }}>Tap it on the phone, or choose from the list.</p>
            <select
              aria-label="Part of the screen"
              value={picked ?? ''}
              onChange={(e) => { setPicked(e.target.value || null); setFb(null) }}
              style={{ width: '100%', minHeight: 48, borderRadius: 14, border: `1.5px solid ${picked ? 'var(--blue)' : 'var(--line)'}`, padding: '0 14px', fontSize: 15, background: '#fff', fontFamily: 'inherit' }}
            >
              <option value="">Choose a part of the screen…</option>
              {c.elements.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
            </select>
          </div>
          <div>
            <div className="h3" style={{ fontSize: 17, marginBottom: 8 }}>2. Which <Term id="ux-law">UX law</Term> does it break?</div>
            <div className="stack" style={{ gap: 8 }} role="radiogroup" aria-label="UX law">
              {c.lawOptions.map((id) => (
                <button key={id} role="radio" aria-checked={law === id} className={`choice ${law === id ? 'on' : ''}`} onClick={() => { setLaw(id); setFb(null) }}>
                  <span className="radio-dot" />
                  <span>
                    {LAW[id].name}
                    <span className="small muted" style={{ display: 'block', fontWeight: 450 }}>{LAW[id].short}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence>
            {fb && !fb.ok && (
              <motion.div className="feedback bad" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} transition={{ duration: 0.4 }}>
                <AlertTriangle size={18} style={{ flex: 'none', marginTop: 2 }} />
                <div><b>Not quite. That’s a lead, not a fail.</b> {fb.text}</div>
              </motion.div>
            )}
          </AnimatePresence>
          {p.culpritWrong >= 3 && (
            <button className="btn btn-ghost" onClick={() => win(true)}><Eye size={16} /> Show me the answer</button>
          )}
          <Sherlock c={c} p={p} stepKey={2} />
        </div>
      ) : (
        <motion.div className="stack" style={{ gap: 14 }} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="feedback good">
            <Check size={20} style={{ flex: 'none', marginTop: 2 }} />
            <div><b>{c.culpritLabel}</b> breaks <b>{LAW[c.law].name}</b>.</div>
          </div>
          <p style={{ fontSize: 17 }}>{c.explain}</p>
          <div className="inner row" style={{ alignItems: 'flex-start' }}>
            <span className="tile blue sm"><Sparkles size={17} /></span>
            <div>
              <b>{LAW[c.law].name}:</b> {LAW[c.law].short}
              <div className="small muted">{LAW[c.law].move}</div>
            </div>
          </div>
        </motion.div>
      )}
      <div className="sticky-cta" style={{ marginTop: 16 }}>
        {solved ? (
          <button className="btn btn-primary btn-lg btn-block" onClick={onNext}>Next: fix it <ArrowRight size={18} /></button>
        ) : (
          <>
            <button className="btn btn-primary btn-lg btn-block" disabled={!picked || !law} onClick={submit}>Check my answer</button>
            {missing && <p className="tiny muted" style={{ textAlign: 'center', marginTop: 6 }}>{missing}</p>}
          </>
        )}
      </div>
    </div>
  )
}

/* -------- Step 4: Fix -------- */
function FixStep({ c, p, onNext }: { c: CaseDef; p: CaseProgress; onNext: () => void }) {
  const fixes = p.fixes
  useEffect(() => {
    setStage({ fixes, key: 3 })
  }, [fixes])
  const toggle = (id: string) => {
    if (fixes.includes(id)) updateCase(c.slug, { fixes: fixes.filter((f) => f !== id) })
    else if (fixes.length < 2) updateCase(c.slug, { fixes: [...fixes, id] })
  }
  return (
    <div className="card panel">
      <PanelHead c={c} eyebrow="Step 4 of 5" title="Fix it" />
      <p className="muted" style={{ marginBottom: 16 }}>Pick up to 2 changes. The phone updates live, so try it out.</p>
      <div className="stack" style={{ gap: 8 }}>
        {c.fixes.map((f) => {
          const on = fixes.includes(f.id)
          const full = !on && fixes.length >= 2
          return (
            <button key={f.id} className={`choice ${on ? 'on' : ''}`} onClick={() => toggle(f.id)} disabled={full} aria-pressed={on} style={full ? { opacity: 0.5 } : undefined}>
              <span className="check">{on && <Check size={14} strokeWidth={3} />}</span>
              <span>{f.label}</span>
            </button>
          )
        })}
      </div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
        <span className="small muted">{fixes.length}/2 changes</span>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-ghost btn-sm" disabled={!fixes.length} onClick={() => updateCase(c.slug, { fixes: fixes.slice(0, -1) })}><Undo2 size={15} /> Undo</button>
          <button className="btn btn-ghost btn-sm" disabled={!fixes.length} onClick={() => updateCase(c.slug, { fixes: [] })}><RotateCcw size={15} /> Reset</button>
        </div>
      </div>
      <div style={{ marginTop: 16 }}><Sherlock c={c} p={p} stepKey={3} /></div>
      <div className="sticky-cta">
        <button className="btn btn-primary btn-lg btn-block" disabled={!fixes.length} onClick={onNext}>
          <FlaskConical size={18} /> Test my fix
        </button>
        {!fixes.length && <p className="tiny muted" style={{ textAlign: 'center', marginTop: 6 }}>Make at least one change first.</p>}
      </div>
    </div>
  )
}

/* -------- Step 5: Test -------- */
function TestStep({ c, p, lawName }: { c: CaseDef; p: CaseProgress; lawName: string }) {
  const [stage, setStageName] = useState<'try' | 'running' | 'result'>('try')
  const [line, setLine] = useState(0)
  const [mine, setMine] = useState<number | null>(null)
  const extra = useRef(0)
  const start = useRef(0)
  const [started, setStarted] = useState(false)
  const res = useMemo(() => simulate(c, p.fixes), [c, p.fixes])

  useEffect(() => {
    setStage({ fixes: p.fixes, key: 4, locked: true, task: `Same task, on your fixed screen: ${c.task.charAt(0).toLowerCase()}${c.task.slice(1)}` })
  }, [p.fixes])
  const begin = () => {
    setStage({ fixes: p.fixes, key: Date.now(), locked: false })
    extra.current = 0
    start.current = performance.now()
    setStarted(true)
  }
  useEffect(() => {
    startHandler = begin
    return () => {
      startHandler = null
    }
  })
  const runTest = () => {
    setStage({ fixes: p.fixes, key: 4, locked: false })
    run()
  }

  useSceneEvents((e) => {
    if (stage !== 'try' || !started) return
    if (e === 'extra-tap') extra.current++
    if (e === 'done' && mine === null) {
      const ms = Math.round(performance.now() - start.current)
      setMine(ms)
      updateCase(c.slug, { afterMs: ms, afterExtra: extra.current })
    }
  })

  const run = () => {
    setStageName('running')
    setLine(0)
    const lines = 3
    for (let i = 1; i <= lines; i++) window.setTimeout(() => setLine(i), i * 750)
    window.setTimeout(() => {
      setStageName('result')
      updateCase(c.slug, (cur) => ({ testRuns: cur.testRuns + 1, result: { before: res.before, after: res.after } }))
      if (res.pass) celebrate()
    }, 2400)
  }

  const finish = () => {
    const cur = p
    const hintsUsed = Object.values(cur.hints).reduce((a, b) => a + b, 0)
    let points = 120 - hintsUsed * 10 - Math.min(3, cur.culpritWrong) * 15 - (cur.assisted ? 30 : 0) - Math.max(0, cur.testRuns - 1) * 10
    points = Math.max(20, points)
    const stars = points >= 100 ? 3 : points >= 70 ? 2 : 1
    const gain = Math.max(0, points - (cur.points ?? 0))
    updateCase(c.slug, { step: 5, solved: true, points: Math.max(points, cur.points ?? 0), stars: Math.max(stars, cur.stars ?? 0), solvedAt: new Date().toISOString() })
    if (gain) addXp(gain)
    addMastery(c.law, 1)
  }

  const lines = ['Splitting 4,000 simulated people into two groups…', 'Group A sees the old screen. Group B sees your fix…', 'Counting what happened…']
  const fmt = (n: number) => `${n}%`

  return (
    <div className="card panel">
      <PanelHead c={c} eyebrow="Step 5 of 5" title={stage === 'result' ? (res.pass ? 'Your fix worked' : 'Not there yet') : 'Test your fix'} />
      {stage === 'try' && (
        <div className="stack" style={{ gap: 14 }}>
          <div className="task">
            <Target size={20} style={{ flex: 'none', marginTop: 1 }} />
            <div><b>Feel it first.</b> Do the same task on your fixed screen: {c.task.toLowerCase()}</div>
          </div>
          <div className="inner row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div className="small"><span className="eyebrow" style={{ display: 'block', marginBottom: 2 }}>Your changes</span>{c.fixes.filter((f) => p.fixes.includes(f.id)).map((f) => f.label).join(' + ')}</div>
            <button className="btn btn-ghost btn-sm" onClick={() => updateCase(c.slug, { step: 3 })}><Undo2 size={15} /> Change fix</button>
          </div>
          {!started && <p className="small muted"><Timer size={14} style={{ display: 'inline', verticalAlign: -2 }} /> Press <b>Start</b> on the phone when you’re ready.</p>}
          {started && mine === null && <LiveTimer from={start.current} />}
          {mine !== null && (
            <motion.div className="feedback good" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <Timer size={20} style={{ flex: 'none' }} />
              <div>
                {c.measure === 'extra'
                  ? <>Extra taps on Pay: <b>{p.beforeExtra ?? '—'}</b> before, <b>{extra.current}</b> now.</>
                  : <>You took <b>{(mine / 1000).toFixed(1)} s</b> this time{p.beforeMs ? <> vs <b>{(p.beforeMs / 1000).toFixed(1)} s</b> before</> : null}.</>}
              </div>
            </motion.div>
          )}
          <p className="small muted">Then run an <Term id="abtest">A/B test</Term> to see how your fix does with thousands of people.</p>
        </div>
      )}
      {stage === 'running' && (
        <div className="stack" style={{ gap: 12, padding: '8px 0 16px' }} aria-live="polite">
          {lines.map((l, i) => (
            <motion.div key={l} className="row" initial={{ opacity: 0 }} animate={{ opacity: i <= line ? 1 : 0.3 }}>
              <span className={`tile sm ${i < line ? 'green' : 'soft'}`}>{i < line ? <Check size={16} /> : <FlaskConical size={16} className={i === line ? 'spin' : ''} />}</span>
              <span>{l}</span>
            </motion.div>
          ))}
        </div>
      )}
      {stage === 'result' && (
        <motion.div className="stack" style={{ gap: 16 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {(() => {
            const best = bestPossible(c)
            const score = fixScore(c, res.improvement)
            const lift = relativeLift(res.before, res.after)
            const M = Math.max(res.before, res.after, best.after) * 1.08
            const h = (v: number) => Math.max(4, (v / M) * 160)
            const verdict = score >= 90 ? 'Best possible fix' : score >= 60 ? 'Strong fix' : score > 0 ? 'Partial fix' : 'No real change'
            return (
              <>
                <div className="score-head">
                  <div>
                    <div className="eyebrow">Fix score</div>
                    <div className="score-num"><CountUp to={score} /><span>/100</span></div>
                    <div className="score-verdict">{verdict}</div>
                  </div>
                  <div className="score-lift">
                    <div className={`lift-num ${res.pass ? 'up' : ''}`}>
                      {c.lowerIsBetter ? `−${Math.abs(lift)}%` : `${lift >= 0 ? '+' : ''}${lift}%`}
                    </div>
                    <div className="small muted">{c.lowerIsBetter ? `fewer ${c.metric}` : `more ${c.metric}`}</div>
                  </div>
                </div>
                <div className="score-track" aria-hidden><motion.div className="score-fill" initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} /></div>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <b className="small">{c.metric[0].toUpperCase() + c.metric.slice(1)} {c.lowerIsBetter ? '(lower is better)' : ''}</b>
                  <SimLabel />
                </div>
                <div className="ab-plot">
                  <div className="ab-best" style={{ bottom: h(best.after) }}><span>Best possible · {fmt(best.after)}</span></div>
                  {[{ label: 'A · Original', v: res.before, cls: 'old' }, { label: 'B · Your fix', v: res.after, cls: res.pass ? 'win' : 'meh' }].map((b, i) => (
                    <div className="ab-col" key={b.label}>
                      <span className="ab-num"><CountUp to={b.v} decimals={c.lowerIsBetter ? 1 : 0} suffix="%" /></span>
                      <motion.div className={`ab-bar2 ${b.cls}`} style={{ height: h(b.v), transformOrigin: 'bottom' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
                    </div>
                  ))}
                </div>
                <div className="ab-labels"><span>A · Original</span><span>B · Your fix</span></div>
                <div className="row wrap-row">
                  <span className="pill"><span><Term id="confidence">Confidence</Term>: {res.confidence}</span></span>
                </div>
                <div className={`feedback ${res.pass ? 'good' : 'info'}`}>
                  {res.pass ? <Check size={20} style={{ flex: 'none', marginTop: 2 }} /> : <Lightbulb size={20} style={{ flex: 'none', marginTop: 2 }} />}
                  <div>
                    {res.pass ? <><b>Proven.</b> {res.why} {fmt(res.before)} → {fmt(res.after)}.</> : <><b>The number barely moved.</b> {res.why} Try a change that tackles {lawName} head on.</>}
                  </div>
                </div>
                <p className="small muted">Real apps never reach {c.lowerIsBetter ? '0%' : '100%'}. Some people always leave: they were only browsing, or changed their mind. A great fix closes the gap to the best possible result.</p>
              </>
            )
          })()}
          {!res.pass && <Sherlock c={c} p={p} stepKey={4} intro="Want a pointer for your next fix?" />}
        </motion.div>
      )}
      <div className="sticky-cta" style={{ marginTop: 16 }}>
        {stage === 'try' && <button className="btn btn-primary btn-lg btn-block" onClick={runTest}><FlaskConical size={18} /> Run the A/B test</button>}
        {stage === 'running' && <button className="btn btn-primary btn-lg btn-block" disabled>Running the test…</button>}
        {stage === 'result' && res.pass && <button className="btn btn-primary btn-lg btn-block" onClick={finish}>See your case report <ArrowRight size={18} /></button>}
        {stage === 'result' && !res.pass && <button className="btn btn-primary btn-lg btn-block" onClick={() => updateCase(c.slug, { step: 3 })}><Undo2 size={18} /> Try another fix</button>}
      </div>
    </div>
  )
}

/* -------- Report -------- */
function Report({ c, p }: { c: CaseDef; p: CaseProgress }) {
  const toast = useToast()
  const law = LAW[c.law]
  const idx = CASES.findIndex((x) => x.slug === c.slug)
  const next = CASES[idx + 1]
  const hintsUsed = Object.values(p.hints).reduce((a, b) => a + b, 0)
  const fixLabels = c.fixes.filter((f) => p.fixes.includes(f.id)).map((f) => f.label)
  const res = p.result
  const share = async () => {
    const url = `${location.origin}/cases/${c.slug}`
    const text = `I cracked “${c.title}” on UX Sherlock and proved ${law.name}: ${c.metric} ${res ? `${res.before}% → ${res.after}%` : ''} (simulated). Can you solve it?`
    try {
      if (navigator.share) await navigator.share({ title: 'UX Sherlock', text, url })
      else {
        await navigator.clipboard.writeText(`${text} ${url}`)
        toast('Result copied. Paste it anywhere.')
      }
    } catch {
      /* cancelled */
    }
  }
  const replay = () => updateCase(c.slug, { step: 0, maxStep: 0, hints: {}, evidenceSeen: [], culpritWrong: 0, assisted: false, fixes: [], testRuns: 0, beforeMs: undefined, afterMs: undefined, result: undefined })

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '32px 0 64px' }}>
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ overflow: 'hidden' }}>
        <div style={{ padding: '36px 32px 28px', background: 'var(--mist)', borderBottom: '1px solid var(--line)', textAlign: 'center' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Case {c.num} · Solved</div>
          <h1 className="h1" style={{ marginBottom: 14 }}>{c.title}</h1>
          <div className="stars" style={{ justifyContent: 'center', marginBottom: 12 }} aria-label={`${p.stars ?? 1} of 3 stars`}>
            {[1, 2, 3].map((i) => (
              <motion.span key={i} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 400, damping: 14 }} className={`star ${i <= (p.stars ?? 1) ? 'on' : ''}`}>
                <Star size={38} fill="currentColor" />
              </motion.span>
            ))}
          </div>
          <div className="stat-num"><CountUp to={p.points ?? 0} /><span className="stat-unit">points</span></div>
        </div>
        <div className="card-pad stack" style={{ gap: 16 }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="tile green lg"><Check size={26} /></span>
            <div>
              <div className="eyebrow">You proved</div>
              <div className="h2" style={{ fontSize: 26 }}>{law.name}</div>
              <p className="muted">{law.short}</p>
            </div>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="inner"><div className="eyebrow" style={{ marginBottom: 4 }}>Culprit</div>{c.culpritLabel}</div>
            <div className="inner"><div className="eyebrow" style={{ marginBottom: 4 }}>Your fix</div>{fixLabels.join(' + ') || '—'}</div>
            <div className="inner">
              <div className="eyebrow" style={{ marginBottom: 4 }}>Result <SimLabel /></div>
              {res ? (
                <>
                  <b style={{ fontSize: 22, fontFamily: 'var(--font-head)' }}>
                    {c.lowerIsBetter ? `−${Math.abs(relativeLift(res.before, res.after))}%` : `+${relativeLift(res.before, res.after)}%`}
                  </b>{' '}
                  <span className="small muted">{c.lowerIsBetter ? 'fewer' : 'more'} {c.metric}</span>
                  <div className="small muted">{res.before}% → {res.after}% · fix score {fixScore(c, Math.abs(res.after - res.before))}/100</div>
                </>
              ) : '—'}
            </div>
            <div className="inner">
              <div className="eyebrow" style={{ marginBottom: 4 }}>You are the evidence</div>
              {c.measure === 'extra' ? (
                <b style={{ fontSize: 22, fontFamily: 'var(--font-head)' }}>{p.beforeExtra ?? '—'} → {p.afterExtra ?? '—'} <span className="small">extra taps</span></b>
              ) : p.beforeMs && p.afterMs ? (
                <b style={{ fontSize: 22, fontFamily: 'var(--font-head)' }}>{(p.beforeMs / 1000).toFixed(1)}s → {(p.afterMs / 1000).toFixed(1)}s</b>
              ) : (
                <span className="small muted">Not enough of your own data this time.</span>
              )}
              <div className="small muted">your own {c.measure === 'extra' ? 'repeat taps' : 'time'}, before → after</div>
            </div>
          </div>
          <div className="wrap-row">
            <span className="pill"><Lightbulb size={14} color="var(--amber)" /> {hintsUsed} hint{hintsUsed === 1 ? '' : 's'}</span>
            <span className="pill"><Target size={14} color="var(--red)" /> {p.culpritWrong} wrong guess{p.culpritWrong === 1 ? '' : 'es'}</span>
            {p.assisted && <span className="pill">Answer shown</span>}
          </div>
          <Rating c={c} p={p} />
          <div className="wrap-row" style={{ gap: 10, marginTop: 4 }}>
            {next ? (
              <Link to={`/cases/${next.slug}`} className="btn btn-primary btn-lg">Next case <ArrowRight size={18} /></Link>
            ) : (
              <Link to="/cases" className="btn btn-primary btn-lg">All cases <ArrowRight size={18} /></Link>
            )}
            <button className="btn btn-ink btn-lg" onClick={share}><Share2 size={18} /> Share</button>
            <button className="btn btn-ghost btn-lg" onClick={replay}><Repeat size={18} /> Replay</button>
          </div>
          <Link to={`/laws/${law.id}`} className="list-row" style={{ borderTop: '1px solid var(--line)', marginTop: 8 }}>
            <span className="tile soft sm"><Sparkles size={17} /></span>
            <span className="grow">Go deeper on {law.name}</span>
            <ChevronRight size={18} />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

function Rating({ c, p }: { c: CaseDef; p: CaseProgress }) {
  const toast = useToast()
  return (
    <div className="row" style={{ flexWrap: 'wrap' }}>
      <span className="small" style={{ fontWeight: 600 }}>How was this case?</span>
      <div className="row" style={{ gap: 6 }} role="radiogroup" aria-label="Rate this case">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={p.rating === n} className={`rate-btn ${p.rating && n <= p.rating ? 'on' : ''}`} onClick={() => { updateCase(c.slug, { rating: n }); toast('Thanks! That helps.') }}>
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

function LockedCase({ c }: { c: CaseDef }) {
  return (
    <div className="player" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
      <Blobs preset="lilac" />
      <div className="card card-pad" style={{ maxWidth: 480, textAlign: 'center', zIndex: 1 }}>
        <span className="tile ink lg" style={{ margin: '0 auto 16px' }}><Lock size={24} /></span>
        <h1 className="h2" style={{ marginBottom: 8 }}>{c.title} is locked</h1>
        <p className="muted" style={{ marginBottom: 20 }}>Solve 2 Rookie cases, or score 4 of 5 in a quick round, to unlock {RANK_NAMES[c.rank]} cases.</p>
        <div className="wrap-row" style={{ justifyContent: 'center' }}>
          <Link to="/cases" className="btn btn-primary">See Rookie cases</Link>
          <Link to="/play" className="btn btn-ghost">Try a quick round</Link>
        </div>
      </div>
    </div>
  )
}

function NotFoundCase() {
  return (
    <div className="player" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
      <div className="card card-pad" style={{ maxWidth: 440, textAlign: 'center' }}>
        <h1 className="h2" style={{ marginBottom: 8 }}>This case doesn’t exist</h1>
        <p className="muted" style={{ marginBottom: 20 }}>Maybe the link is old. Pick another one.</p>
        <Link to="/cases" className="btn btn-primary">Go to cases</Link>
      </div>
    </div>
  )
}
