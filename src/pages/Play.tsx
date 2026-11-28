import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Zap, Check, X, Lightbulb, ArrowRight, Repeat, Trophy, Flame, Unlock } from 'lucide-react'
import { LAWS, LAW, type LawId } from '../data/laws'
import { Blobs, CountUp, celebrate } from '../components/ui'
import { addMastery, addXp, getState, markActive, setState } from '../lib/store'

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

type Ans = { law: LawId; picked: LawId; hint: boolean }

export default function Play() {
  const [seed, setSeed] = useState(0)
  const qs = useMemo(() => shuffle(LAWS).slice(0, 5).map((l) => ({ law: l, opts: shuffle(l.q.options) })), [seed])
  const [i, setI] = useState(-1)
  const [answers, setAnswers] = useState<Ans[]>([])
  const [picked, setPicked] = useState<LawId | null>(null)
  const [sel, setSel] = useState<LawId | null>(null)
  const [hint, setHint] = useState(false)
  const [combo, setCombo] = useState(0)
  const [unlockedNow, setUnlockedNow] = useState(false)

  const q = qs[i]
  const score = answers.filter((a) => a.law === a.picked).length
  const pts = answers.reduce((s, a) => s + (a.law === a.picked ? (a.hint ? 5 : 10) : 0), 0)

  const start = () => {
    setSeed((s) => s + 1)
    setI(0)
    setAnswers([])
    setPicked(null)
    setSel(null)
    setHint(false)
    setCombo(0)
    setUnlockedNow(false)
    markActive()
  }
  const choose = (o: LawId) => {
    if (picked) return
    setPicked(o)
    const ok = o === q.law.id
    setCombo((c) => (ok ? c + 1 : 0))
    if (ok) addMastery(q.law.id, 1)
    setAnswers((a) => [...a, { law: q.law.id, picked: o, hint }])
  }
  const next = () => {
    if (i === 4) {
      const final = answers.filter((a) => a.law === a.picked).length
      const before = getState().rounds.best
      setState((s) => ({ ...s, rounds: { played: s.rounds.played + 1, best: Math.max(s.rounds.best, final) } }))
      addXp(pts)
      if (final >= 4) celebrate()
      if (final >= 4 && before < 4) setUnlockedNow(true)
      setI(5)
    } else {
      setI(i + 1)
      setPicked(null)
      setSel(null)
      setHint(false)
    }
  }

  return (
    <div style={{ position: 'relative', minHeight: '70vh' }}>
      <Blobs preset="sunset" />
      <div className="wrap" style={{ position: 'relative', maxWidth: 760, paddingTop: 32, paddingBottom: 48 }}>
        {i === -1 && (
          <motion.div className="card card-pad" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', padding: 'clamp(28px,6vw,56px)' }}>
            <span className="tile ink lg" style={{ margin: '0 auto 18px' }}><Zap size={26} /></span>
            <h1 className="h1" style={{ marginBottom: 10 }}>Quick round</h1>
            <p className="lede" style={{ margin: '0 auto 8px' }}>5 real-world problems. Name the law behind each one.</p>
            <p className="small muted" style={{ marginBottom: 24 }}>About 2 minutes · 10 points each · score 4+ to unlock Detective cases</p>
            <button className="btn btn-primary btn-lg" onClick={start}>Start the round <ArrowRight size={18} /></button>
            {getState().rounds.played > 0 && <p className="small muted" style={{ marginTop: 14 }}>Your best: {getState().rounds.best} / 5</p>}
          </motion.div>
        )}

        {q && i < 5 && (
          <div>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="small" style={{ fontWeight: 650 }}>Question {i + 1} of 5</span>
              <AnimatePresence>
                {combo >= 2 && (
                  <motion.span key={combo} className="pill" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                    <Flame size={14} color="var(--red)" /> {combo} in a row
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="small mono">{pts} pts</span>
            </div>
            <div className="progress" style={{ marginBottom: 20 }}><span style={{ width: `${(i / 5) * 100}%`, background: 'var(--blue)' }} /></div>
            <AnimatePresence mode="wait">
              <motion.div key={i} className="card card-pad" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>Which law is broken?</div>
                <h2 className="h3" style={{ fontSize: 22, lineHeight: 1.3, marginBottom: 18 }}>{q.law.q.scenario}</h2>
                <div className="stack" style={{ gap: 8 }}>
                  {q.opts.map((o) => {
                    const st = picked ? (o === q.law.id ? 'right' : o === picked ? 'wrong' : '') : o === sel ? 'on' : ''
                    return (
                      <button key={o} className={`choice ${st}`} disabled={!!picked} onClick={() => setSel(o)} aria-pressed={o === sel}>
                        <span className="radio-dot" />
                        <span className="grow">
                          {LAW[o].name}
                          <span className="small muted" style={{ display: 'block', fontWeight: 450 }}>{LAW[o].short}</span>
                        </span>
                        {st === 'right' && <Check size={18} color="var(--green)" />}
                        {st === 'wrong' && <X size={18} color="var(--red)" />}
                      </button>
                    )
                  })}
                </div>
                {!picked && <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: 14 }} disabled={!sel} onClick={() => sel && choose(sel)}>Check my answer</button>}
                {!picked && !hint && <button className="btn btn-violet btn-sm" style={{ marginTop: 12 }} onClick={() => setHint(true)}><Lightbulb size={15} /> Hint (half points)</button>}
                {!picked && hint && <div className="feedback info" style={{ marginTop: 12 }}><Lightbulb size={18} style={{ flex: 'none', marginTop: 2 }} />{q.law.q.hint}</div>}
                {picked && (
                  <motion.div className={`feedback ${picked === q.law.id ? 'good' : 'bad'}`} style={{ marginTop: 12 }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    {picked === q.law.id ? <Check size={18} style={{ flex: 'none', marginTop: 2 }} /> : <X size={18} style={{ flex: 'none', marginTop: 2 }} />}
                    <div><b>{picked === q.law.id ? 'Correct.' : `It’s ${q.law.name}.`}</b> {q.law.q.why}</div>
                  </motion.div>
                )}
                {picked && (
                  <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: 16 }} onClick={next} autoFocus>
                    {i === 4 ? 'See my score' : 'Next question'} <ArrowRight size={18} />
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {i === 5 && (
          <motion.div className="card card-pad" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
            <div style={{ textAlign: 'center', padding: '12px 0 20px' }}>
              <span className={`tile lg ${score >= 4 ? 'amber' : 'blue'}`} style={{ margin: '0 auto 14px' }}><Trophy size={26} /></span>
              <div className="stat-num" style={{ fontSize: 64 }}><CountUp to={score} />/5</div>
              <p className="muted" style={{ marginTop: 6 }}>+{pts} points · {score === 5 ? 'Flawless!' : score >= 4 ? 'Sharp eyes.' : score >= 2 ? 'Good start.' : 'Every detective starts somewhere.'}</p>
            </div>
            {unlockedNow && (
              <div className="feedback good" style={{ marginBottom: 16 }}><Unlock size={18} style={{ flex: 'none', marginTop: 2 }} /><div><b>Detective cases unlocked.</b> <Link to="/cases">Go to the case board</Link></div></div>
            )}
            {answers.some((a) => a.law !== a.picked) && (
              <>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Review</div>
                <div className="stack" style={{ gap: 8, marginBottom: 20 }}>
                  {answers.filter((a) => a.law !== a.picked).map((a) => (
                    <Link key={a.law} to={`/laws/${a.law}`} className="inner row" style={{ textDecoration: 'none', color: 'inherit', alignItems: 'flex-start' }}>
                      <X size={18} color="var(--red)" style={{ flex: 'none', marginTop: 2 }} />
                      <div className="grow"><b>{LAW[a.law].name}</b> <span className="muted small">(you said {LAW[a.picked].name})</span><div className="small muted">{LAW[a.law].q.why}</div></div>
                      <ArrowRight size={16} />
                    </Link>
                  ))}
                </div>
              </>
            )}
            <div className="wrap-row" style={{ gap: 10 }}>
              <button className="btn btn-primary btn-lg" onClick={start}><Repeat size={18} /> Play again</button>
              <Link to="/cases" className="btn btn-ghost btn-lg">Open a full case</Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
