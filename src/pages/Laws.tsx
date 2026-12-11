import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, FolderSearch } from 'lucide-react'
import { LAWS } from '../data/laws'
import { Blobs, HoverCorner } from '../components/ui'
import { useStore } from '../lib/store'

export function Mastery({ n }: { n: number }) {
  return (
    <span className="row" style={{ gap: 3 }} aria-label={`Mastery ${n} of 3`}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ width: 14, height: 5, borderRadius: 3, background: i < n ? 'var(--green)' : '#dde2ea' }} />
      ))}
    </span>
  )
}

export default function Laws() {
  const mastery = useStore((s) => s.mastery)
  const [q, setQ] = useState('')
  const list = LAWS.filter((l) => (l.name + l.short + l.family).toLowerCase().includes(q.toLowerCase()))
  const learned = Object.values(mastery).filter((n) => (n ?? 0) > 0).length
  return (
    <div style={{ position: 'relative' }}>
      <Blobs preset="soft" />
      <div className="wrap" style={{ position: 'relative', paddingTop: 32, paddingBottom: 40 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Law library</div>
        <h1 className="h1">15 UX laws, in plain words</h1>
        <p className="lede" style={{ marginTop: 8 }}>Each one takes a minute. Learn it, then prove it in a case.</p>
        <div className="row" style={{ marginTop: 24, flexWrap: 'wrap', gap: 12 }}>
          <label className="card row" style={{ padding: '0 14px', minHeight: 48, flex: '1 1 260px', maxWidth: 420, gap: 8 }}>
            <Search size={18} color="var(--muted)" />
            <span className="sr-only">Search laws</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search laws…" style={{ border: 0, outline: 0, flex: 1, fontSize: 15, fontFamily: 'inherit', background: 'transparent', minHeight: 46 }} />
          </label>
          <span className="pill"><span className="dot green" />{learned} of 15 learned</span>
        </div>
        <div className="grid-3" style={{ marginTop: 28 }}>
          {list.map((l, i) => (
            <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
              <Link to={`/laws/${l.id}`} className={`folder hx hx-light c${i % 6}`} style={{ minHeight: 150, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="mono tiny muted" style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>{l.family}</span>
                  <Mastery n={mastery[l.id] ?? 0} />
                </div>
                <b style={{ fontFamily: 'var(--font-head)', fontSize: 21, letterSpacing: '-0.02em' }}>{l.name}</b>
                <span className="small" style={{ color: 'var(--ink-2)' }}>{l.short}</span>
                {l.caseSlug && <span className="tiny" style={{ marginTop: 'auto', fontWeight: 600, color: 'var(--blue-deep)', display: 'flex', gap: 4, alignItems: 'center' }}><FolderSearch size={13} /> Has a case</span>}
                <HoverCorner />
              </Link>
            </motion.div>
          ))}
        </div>
        {!list.length && <p className="muted" style={{ marginTop: 24 }}>No law matches “{q}”.</p>}
      </div>
    </div>
  )
}
