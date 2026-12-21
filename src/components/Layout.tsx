import { useEffect, useId, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Home, FolderSearch, Zap, BookOpen, Award, Star, Sun, Moon } from 'lucide-react'
import { useStore } from '../lib/store'
import { setTheme, useTheme } from '../lib/theme'
import { CASES } from '../data/cases'

// Detective mark: the U is a detective's face in profile (nose, chin, eye) under a
// deerstalker hat, and the X is the clue in blue. Drawn on a 64px grid. Hat seams and
// the gap under the brim are cut out with a mask, so the mark works on any background.
const MARK = {
  crown: 'M13 31C13 17 21.5 8.5 32.5 8.5S52 17 52 29z',
  seams: 'M32.5 9.5C28.5 15 26.6 22 26.8 30.5M32.5 9.5c4.6 5 7.4 11.6 8.4 19.8M32.5 9.5c-7 3.6-12.4 10.6-14 20',
  bow: 'M32.4 8.2c-3-4-7.2-4.2-7.6-2-.4 2 3.6 2.8 7.6 2zm.2 0c3.2-4 7.4-4 7.8-1.8.3 2-3.8 2.6-7.8 1.8z',
  brim: 'M4.8 36.6C14 27.4 41 23.6 60.4 30.4c-1 3.4-4.6 5-9 4.2C36 31.8 20 33 7.6 39.6c-1.8.4-3.4-.9-2.8-3z',
  brimLine: 'M10 34.4C21 29 38 27.4 52.6 30',
  u: 'M10 27V37.4L3.6 43.8c-.7.9-.3 1.9.8 2.1L10 47.2V44a14 14 0 0 0 28 0V27zM17.4 27v17a6.6 6.6 0 0 0 13.2 0V27z',
  x: 'M40 27l16 31M56 27l-16 31',
}
const HAT_FLIP = 'translate(64 -6) scale(-1 1)'
export function LogoMark({ size = 40 }: { size?: number }) {
  const id = 'logo-cut-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect width="64" height="64" fill="#fff" />
        <g transform={HAT_FLIP}>
          <path d={MARK.brim} fill="#000" stroke="#000" strokeWidth={2.6} />
          <path d={MARK.brim} fill="#fff" />
          <path d={MARK.seams} fill="none" stroke="#000" strokeWidth={1.5} strokeLinecap="round" />
          <path d={MARK.brimLine} fill="none" stroke="#000" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      </mask>
      <g mask={`url(#${id})`}>
        <path className="logo-ink" fillRule="evenodd" d={MARK.u} />
        <path className="logo-x" d={MARK.x} strokeWidth={7.4} />
        <circle className="logo-ink" cx="22.4" cy="38.6" r="2.4" />
        <g className="logo-ink" transform={HAT_FLIP}>
          <path d={MARK.crown} />
          <path d={MARK.bow} />
          <path d={MARK.brim} />
        </g>
      </g>
    </svg>
  )
}

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="UX Sherlock home">
      <LogoMark size={44} />
      <span className="logo-text">UX Sherlock</span>
    </Link>
  )
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const xp = useStore((s) => s.xp)
  const cases = useStore((s) => s.cases)
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  // Next case to play: one already in progress, else the first unsolved one.
  const order = CASES.map((c) => c.slug)
  const inProgress = order.find((sl) => cases[sl] && !cases[sl].solved && (cases[sl].maxStep ?? cases[sl].step) > 0)
  const nextSlug = inProgress ?? order.find((sl) => !cases[sl]?.solved) ?? order[0]
  const ctaLabel = inProgress ? 'Continue case' : 'Start a case'
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 8)
      setPastHero(window.scrollY > window.innerHeight * 0.7)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main">
          <NavLink to="/cases">Cases</NavLink>
          <NavLink to="/play">Quick play</NavLink>
          <NavLink to="/laws">UX laws</NavLink>
          <NavLink to="/casebook">Casebook</NavLink>
        </nav>
        <div className="row">
          <ThemeToggle />
          <Link to="/casebook" className="xp-chip" aria-label={`${xp} points. Open your casebook`}>
            <span className="tile amber" style={{ width: 22, height: 22, borderRadius: 7 }}><Star size={13} fill="#fff" /></span>
            {xp}
          </Link>
          {/* On the home page the hero already has the main CTA, so the header one only appears once the hero scrolls away. */}
          <Link
            to={`/cases/${nextSlug}`}
            className={`btn btn-ink btn-sm nav-cta ${onHome && !pastHero ? 'nav-cta-hidden' : ''}`}
            aria-hidden={onHome && !pastHero}
            tabIndex={onHome && !pastHero ? -1 : undefined}
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </header>
  )
}

function TabBar() {
  const items = [
    { to: '/', label: 'Home', I: Home, end: true },
    { to: '/cases', label: 'Cases', I: FolderSearch },
    { to: '/play', label: 'Play', I: Zap },
    { to: '/laws', label: 'Laws', I: BookOpen },
    { to: '/casebook', label: 'You', I: Award },
  ]
  return (
    <nav className="tabbar" aria-label="Main">
      {items.map(({ to, label, I, end }) => (
        <NavLink key={to} to={to} end={end}>
          <I size={21} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="stack" style={{ gap: 6 }}>
          <Logo />
          <span className="small muted">Free. No ads. No trackers. Made in India.</span>
        </div>
        <nav className="wrap-row" style={{ gap: 20 }} aria-label="Footer">
          <Link to="/cases">Cases</Link>
          <Link to="/laws">UX laws</Link>
          <Link to="/help">How it works</Link>
          <Link to="/help#simulated">Is the data real?</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}

export function ThemeToggle() {
  const theme = useTheme()
  const dark = theme === 'night'
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(dark ? 'paper' : 'night')}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
    >
      <span className={`tt-opt ${!dark ? 'on' : ''}`}><Sun size={15} /></span>
      <span className={`tt-opt ${dark ? 'on' : ''}`}><Moon size={15} /></span>
    </button>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    document.body.classList.add('has-tabbar')
    return () => document.body.classList.remove('has-tabbar')
  }, [])
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Nav />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
