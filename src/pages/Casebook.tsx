import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Check, Flame, Lightbulb, Star, Trash2, ArrowRight } from 'lucide-react'
import { CASES } from '../data/cases'
import { LAWS, LAW } from '../data/laws'
import { ThemeToggle } from '../components/Layout'
import { Blobs, CaseIcon, CountUp, Sheet, useToast } from '../components/ui'
import { rankFor, resetAll, setReduceMotion, streak, useStore, isStorageOk } from '../lib/store'
import { Mastery } from './Laws'

export default function Casebook() {
  const s = useStore((x) => x)
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const [typed, setTyped] = useState('')
  const solved = CASES.filter((c) => s.cases[c.slug]?.solved)
  const learned = LAWS.filter((l) => (s.mastery[l.id] ?? 0) > 0)
  const hints = Object.values(s.cases).reduce((a, p) => a + Object.values(p.hints).reduce((x, y) => x + y, 0), 0)
  const st = streak(s.days)
  const rank = rankFor(s.xp)

  const stats = [
    { I: Search, c: 'blue', t: 'Cases solved', sub: `of ${CASES.length} open cases`, n: solved.length, unit: 'cases' },
    { I: Check, c: 'green', t: 'Laws learned', sub: 'out of 15', n: learned.length, unit: 'laws' },
    { I: Flame, c: 'amber', t: 'Streak', sub: 'days in a row', n: st, unit: 'days' },
    { I: Lightbulb, c: 'red', t: 'Hints used', sub: 'fewer is better', n: hints, unit: 'hints' },
  ]

  return (
    <div style={{ position: 'relative' }}>
      <Blobs preset="morning" />
      <div className="wrap" style={{ position: 'relative', paddingTop: 32, paddingBottom: 40 }}>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Your casebook</div>
            <h1 className="h1">{rank.name}</h1>
            <p className="lede" style={{ marginTop: 8 }}>Everything you’ve proven, saved on this device.</p>
          </div>
          <div className="card" style={{ padding: '16px 20px', minWidth: 260 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="row" style={{ gap: 6, fontWeight: 650 }}><Star size={16} fill="var(--amber)" color="var(--amber)" /> <CountUp to={s.xp} /> points</span>
              <span className="small muted">{rank.next ? `${rank.next.min - s.xp} to ${rank.next.name}` : 'Top rank'}</span>
            </div>
            <div className="progress"><span style={{ width: `${rank.pct * 100}%`, background: 'var(--amber)' }} /></div>
          </div>
        </div>

        <div className="grid-4" style={{ marginTop: 28 }}>
          {stats.map(({ I, c, t, sub, n, unit }) => (
            <div key={t} className="card" style={{ padding: 12 }}>
              <div className="row" style={{ padding: '8px 8px 14px' }}>
                <span className={`tile ${c}`}><I size={20} /></span>
                <div><b>{t}</b><div className="tiny muted">{sub}</div></div>
              </div>
              <div className="inner"><span className="stat-num"><CountUp to={n} /></span><span className="stat-unit">{unit}</span></div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ marginTop: 24, alignItems: 'start' }}>
          <div className="card card-pad">
            <h2 className="h3" style={{ marginBottom: 8 }}>Solved cases</h2>
            {solved.length === 0 ? (
              <div className="inner" style={{ textAlign: 'center', padding: 24 }}>
                <p className="muted" style={{ marginBottom: 12 }}>Your solved cases will appear here.</p>
                <Link to="/cases/checkout-ghost" className="btn btn-primary btn-sm">Start your first case <ArrowRight size={15} /></Link>
              </div>
            ) : (
              solved.map((c) => {
                const p = s.cases[c.slug]
                return (
                  <Link key={c.slug} to={`/cases/${c.slug}`} className="list-row">
                    <span className="tile soft sm"><CaseIcon icon={c.icon} size={17} /></span>
                    <span className="grow"><b style={{ display: 'block' }}>{c.title}</b><span className="small muted">{LAW[c.law].name}{p.result ? ` · ${p.result.before}% → ${p.result.after}%` : ''}</span></span>
                    <span className="row" style={{ gap: 2 }}>{[1, 2, 3].map((i) => <Star key={i} size={14} fill={i <= (p.stars ?? 0) ? 'var(--amber)' : 'var(--line)'} color={i <= (p.stars ?? 0) ? 'var(--amber)' : 'var(--line)'} />)}</span>
                    <b className="small" style={{ minWidth: 44, textAlign: 'right' }}>{p.points}</b>
                  </Link>
                )
              })
            )}
          </div>
          <div className="card card-pad">
            <h2 className="h3" style={{ marginBottom: 8 }}>Law mastery</h2>
            {LAWS.map((l) => (
              <Link key={l.id} to={`/laws/${l.id}`} className="list-row" style={{ padding: '10px 4px' }}>
                <span className="grow small" style={{ fontWeight: 550 }}>{l.name}</span>
                <Mastery n={s.mastery[l.id] ?? 0} />
              </Link>
            ))}
          </div>
        </div>

        <div className="card card-pad" style={{ marginTop: 24 }}>
          <h2 className="h3" style={{ marginBottom: 12 }}>Settings</h2>
          <label className="row" style={{ justifyContent: 'space-between', padding: '8px 0', cursor: 'pointer' }}>
            <span><b>Reduce motion</b><span className="small muted" style={{ display: 'block' }}>Turns off animations, confetti and count-ups.</span></span>
            <input type="checkbox" checked={s.reduceMotion} onChange={(e) => setReduceMotion(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--blue)' }} />
          </label>
          <div className="row" style={{ justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--line)', marginTop: 8 }}>
            <span><b>Theme</b><span className="small muted" style={{ display: 'block' }}>Light or dark. Saved on this device.</span></span>
            <ThemeToggle />
          </div>
          <div className="row" style={{ justifyContent: 'space-between', padding: '12px 0 0', borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
            <span><b>Reset all progress</b><span className="small muted" style={{ display: 'block' }}>Clears cases, points and mastery on this device.</span></span>
            <button className="btn btn-danger btn-sm" onClick={() => setConfirm(true)}><Trash2 size={15} /> Reset</button>
          </div>
          {!isStorageOk() && <p className="small" style={{ color: 'var(--red)', marginTop: 12 }}>Progress won’t be saved in this browser mode.</p>}
          <p className="tiny muted" style={{ marginTop: 14 }}>Accounts to sync progress across devices are coming later. For now, nothing leaves your browser.</p>
        </div>
      </div>
      <Sheet open={confirm} onClose={() => setConfirm(false)} label="Reset progress">
        <h3 className="h2" style={{ fontSize: 24, marginBottom: 8 }}>Reset everything?</h3>
        <p className="muted" style={{ marginBottom: 14 }}>This deletes all your cases, points and mastery on this device. It can’t be undone. Type RESET to confirm.</p>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type RESET to confirm" style={{ width: '100%', minHeight: 46, borderRadius: 12, border: '1.5px solid var(--line)', padding: '0 12px', fontSize: 15, marginBottom: 14, fontFamily: 'inherit', background: 'var(--well)', color: 'var(--ink)' }} />
        <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
          <button className="btn btn-danger" disabled={typed !== 'RESET'} onClick={() => { resetAll(); setConfirm(false); setTyped(''); toast('Progress reset.') }}>Reset</button>
        </div>
      </Sheet>
    </div>
  )
}
