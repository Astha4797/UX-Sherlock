import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, ArrowRight, Lightbulb, MapPin, Wand2, ChevronLeft } from 'lucide-react'
import { LAW, LAWS, type LawId } from '../data/laws'
import { caseBySlug } from '../data/cases'
import { Blobs, celebrate } from '../components/ui'
import { addMastery, addXp, useStore } from '../lib/store'
import { Mastery } from './Laws'

export default function LawPage() {
  const { id = '' } = useParams()
  const law = LAW[id as LawId]
  const mastery = useStore((s) => (law ? s.mastery[law.id] ?? 0 : 0))
  const [ans, setAns] = useState<LawId | null>(null)
  const [hint, setHint] = useState(false)
  const [sel, setSel] = useState<LawId | null>(null)
  useEffect(() => {
    setAns(null)
    setSel(null)
    setHint(false)
    if (law) document.title = `${law.name}: ${law.short} · UX Sherlock`
  }, [law])
  if (!law)
    return (
      <div className="wrap" style={{ padding: '64px 16px' }}>
        <h1 className="h2">We couldn’t find that law.</h1>
        <Link to="/laws" className="btn btn-primary" style={{ marginTop: 16 }}>See all laws</Link>
      </div>
    )
  const cs = law.caseSlug ? caseBySlug(law.caseSlug) : undefined
  const idx = LAWS.findIndex((l) => l.id === law.id)
  const next = LAWS[(idx + 1) % LAWS.length]
  const choose = (o: LawId) => {
    if (ans) return
    setAns(o)
    if (o === law.id) {
      addMastery(law.id, 1)
      addXp(hint ? 5 : 10)
      celebrate()
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <Blobs preset="morning" />
      <div className="wrap" style={{ position: 'relative', maxWidth: 880 }}>
        <div className="law-hero">
          <Link to="/laws" className="small row" style={{ gap: 4, textDecoration: 'none', fontWeight: 600, marginBottom: 20 }}><ChevronLeft size={16} /> All laws</Link>
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <span className="eyebrow">{law.family}</span>
            <span className="row small" style={{ gap: 8 }}>Mastery <Mastery n={mastery} /></span>
          </div>
          <h1 className="h-hero" style={{ fontSize: 'clamp(40px, 6vw, 68px)', margin: '10px 0 14px' }}>{law.name}</h1>
          <p className="lede" style={{ fontSize: 22, color: 'var(--ink)', fontWeight: 550 }}>{law.short}</p>
        </div>

        <div className="stack" style={{ gap: 20, paddingBottom: 48 }}>
          <div className="card card-pad">
            <p style={{ fontSize: 18 }}>{law.meaning}</p>
            <div className="row" style={{ marginTop: 16, alignItems: 'flex-start' }}>
              <span className="tile amber sm"><MapPin size={17} /></span>
              <p className="muted"><b style={{ color: 'var(--ink)' }}>You’ve seen it:</b> {law.seenIn}</p>
            </div>
          </div>

          <div className="bad-good">
            <div className="bg-card bad">
              <div className="row" style={{ marginBottom: 8 }}><span className="tile red sm"><X size={18} /></span><b>Breaks the law</b></div>
              <p>{law.bad}</p>
            </div>
            <div className="bg-card good">
              <div className="row" style={{ marginBottom: 8 }}><span className="tile green sm"><Check size={18} /></span><b>Follows the law</b></div>
              <p>{law.good}</p>
            </div>
          </div>

          <div className="card card-pad row" style={{ alignItems: 'flex-start' }}>
            <span className="tile blue sm"><Wand2 size={17} /></span>
            <div><b>The designer’s move</b><p className="muted">{law.move}</p></div>
          </div>

          <div className="card card-pad">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Quick check</div>
            <h2 className="h3" style={{ fontSize: 20, marginBottom: 14 }}>{law.q.scenario} Which law explains it?</h2>
            <div className="stack" style={{ gap: 8 }}>
              {[...law.q.options.slice(idx % 4), ...law.q.options.slice(0, idx % 4)].map((o) => {
                const state = ans ? (o === law.id ? 'right' : o === ans ? 'wrong' : '') : o === sel ? 'on' : ''
                return (
                  <button key={o} className={`choice ${state}`} disabled={!!ans} onClick={() => setSel(o)} aria-pressed={o === sel}>
                    <span className="radio-dot" />
                    <span className="grow">{LAW[o].name}</span>
                    {state === 'right' && <Check size={18} color="var(--green)" />}
                    {state === 'wrong' && <X size={18} color="var(--red)" />}
                  </button>
                )
              })}
            </div>
            {!ans && <button className="btn btn-primary btn-block" style={{ marginTop: 14 }} disabled={!sel} onClick={() => sel && choose(sel)}>Check my answer</button>}
            {!ans && !hint && <button className="btn btn-violet btn-sm" style={{ marginTop: 12 }} onClick={() => setHint(true)}><Lightbulb size={15} /> Hint</button>}
            {!ans && hint && <div className="feedback info" style={{ marginTop: 12 }}><Lightbulb size={18} style={{ flex: 'none', marginTop: 2 }} />{law.q.hint}</div>}
            <AnimatePresence>
              {ans && (
                <motion.div className={`feedback ${ans === law.id ? 'good' : 'bad'}`} style={{ marginTop: 12 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  {ans === law.id ? <Check size={18} style={{ flex: 'none', marginTop: 2 }} /> : <X size={18} style={{ flex: 'none', marginTop: 2 }} />}
                  <div><b>{ans === law.id ? `Right! +${hint ? 5 : 10} points.` : 'Not this one.'}</b> {law.q.why}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="wrap-row" style={{ gap: 10 }}>
            {cs ? (
              <Link to={`/cases/${cs.slug}`} className="btn btn-primary btn-lg">Prove it in a case <ArrowRight size={18} /></Link>
            ) : (
              <Link to="/play" className="btn btn-primary btn-lg">Practise in a quick round <ArrowRight size={18} /></Link>
            )}
            <Link to={`/laws/${next.id}`} className="btn btn-ghost btn-lg">Next: {next.name}</Link>
          </div>
          <p className="tiny muted">Sources: Laws of UX (lawsofux.com), Nielsen Norman Group. Examples are illustrative.</p>
        </div>
      </div>
    </div>
  )
}
