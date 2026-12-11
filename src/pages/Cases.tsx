import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, Timer, Check } from 'lucide-react'
import { CASES, COMING_SOON, RANK_NAMES, isRankUnlocked } from '../data/cases'
import { LAW } from '../data/laws'
import { Blobs, CaseIcon, HoverCorner } from '../components/ui'
import { useStore } from '../lib/store'

export default function Cases() {
  const cases = useStore((s) => s.cases)
  const roundBest = useStore((s) => s.rounds.best)
  const solved = new Set(Object.entries(cases).filter(([, p]) => p.solved).map(([k]) => k))
  const firstOpen = CASES.find((c) => !solved.has(c.slug) && isRankUnlocked(c.rank, solved, roundBest))

  return (
    <div style={{ position: 'relative' }}>
      <Blobs preset="lilac" />
      <div className="wrap" style={{ position: 'relative', paddingTop: 32, paddingBottom: 40 }}>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Case board</div>
            <h1 className="h1">Pick a case</h1>
            <p className="lede" style={{ marginTop: 8 }}>Solve Rookie cases to unlock harder ones.</p>
          </div>
          <div className="card" style={{ padding: '16px 20px', minWidth: 240 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="small" style={{ fontWeight: 600 }}>Cases solved</span>
              <b>{solved.size} / {CASES.length}</b>
            </div>
            <div className="progress"><span style={{ width: `${(solved.size / CASES.length) * 100}%` }} /></div>
          </div>
        </div>

        {([1, 2, 3] as const).map((rank) => {
          const list = CASES.filter((c) => c.rank === rank)
          const soon = COMING_SOON.filter((c) => c.rank === rank)
          const unlocked = isRankUnlocked(rank, solved, roundBest)
          return (
            <section key={rank} aria-labelledby={`rank-${rank}`}>
              <div className="rank-head">
                <span className={`tile sm ${rank === 1 ? 'blue' : rank === 2 ? 'violet' : 'ink'}`}>{unlocked ? <span style={{ fontWeight: 800 }}>{rank}</span> : <Lock size={16} />}</span>
                <h2 id={`rank-${rank}`} className="h2" style={{ fontSize: 26 }}>{RANK_NAMES[rank]}</h2>
                {!unlocked && rank === 2 && <span className="small muted">Solve 2 Rookie cases, or score 4/5 in a <Link to="/play">quick round</Link></span>}
                {rank === 3 && <span className="small muted">Coming soon</span>}
              </div>
              <div className="grid-3">
                {list.map((c, i) => {
                  const p = cases[c.slug]
                  const featured = c.slug === firstOpen?.slug
                  if (!unlocked)
                    return (
                      <div key={c.slug} className="card case-card locked" aria-label={`${c.title}, locked`}>
                        <span className="tile sm soft"><Lock size={16} /></span>
                        <div><div className="case-num">CASE {c.num}</div><h3 className="h3" style={{ margin: '4px 0' }}>{c.title}</h3><p className="small muted">{c.mystery}</p></div>
                      </div>
                    )
                  return (
                    <motion.div key={c.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                      <Link to={`/cases/${c.slug}`} className={`card case-card lift hx ${featured ? 'featured hx-light' : ''}`}>
                        <div className="row" style={{ justifyContent: 'space-between' }}>
                          <span className={`tile sm ${featured ? '' : 'soft'}`} style={featured ? { background: 'rgba(255,255,255,0.25)' } : undefined}><CaseIcon icon={c.icon} size={18} /></span>
                          {p?.solved ? (
                            <span className="status green"><span className="dot green" />Solved · {p.points} pts</span>
                          ) : p && p.step > 0 ? (
                            <span className="status amber" style={featured ? { color: '#fff' } : undefined}><span className="dot amber" />Step {p.step + 1} of 5</span>
                          ) : (
                            <span className="status" style={{ color: featured ? '#fff' : 'var(--blue-deep)' }}><span className="dot" style={{ background: featured ? '#fff' : 'var(--blue)' }} />{featured ? 'Up next' : 'New'}</span>
                          )}
                        </div>
                        <div>
                          <div className="case-num">CASE {c.num} · {c.appKind}</div>
                          <h3 className="h3" style={{ fontSize: 22, margin: '4px 0 6px' }}>{c.title}</h3>
                          <p className="small" style={{ opacity: featured ? 0.92 : 0.75 }}>{c.mystery}</p>
                        </div>
                        <div className="row hx-room" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                          {p?.solved ? <span className="tag"><Check size={13} /> {LAW[c.law].name}</span> : <span className="tag">Law: hidden</span>}
                          <span className="row" style={{ gap: 4, fontWeight: 650, fontSize: 14 }}>
                            {featured ? <>Start</> : <><Timer size={15} /> {c.minutes} min</>}
                          </span>
                        </div>
                        <HoverCorner />
                      </Link>
                    </motion.div>
                  )
                })}
                {soon.map((s) => (
                  <div key={s.num} className="card case-card locked">
                    <span className="tile sm soft"><Lock size={16} /></span>
                    <div><div className="case-num">CASE {s.num}</div><h3 className="h3" style={{ margin: '4px 0' }}>{s.title}</h3><p className="small muted">New case landing soon.</p></div>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
