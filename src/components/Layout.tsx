import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Home, FolderSearch, Zap, BookOpen, Award, Star } from 'lucide-react'
import { useStore } from '../lib/store'
import { CASES } from '../data/cases'

// Case-file mark: ink folder, blue tab, "UX" stamped in white. Drawn on a 32px grid.
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M2 10.5A2.5 2.5 0 0 1 4.5 8h7l3 3h13A2.5 2.5 0 0 1 30 13.5v12A2.5 2.5 0 0 1 27.5 28h-23A2.5 2.5 0 0 1 2 25.5z" fill="#14161c" />
      <path d="M2 10.5A2.5 2.5 0 0 1 4.5 8h7l3 3H2z" fill="#3d7bff" />
      <path d="M7.8 14.5v5.2a3.2 3.2 0 0 0 6.4 0v-5.2M18 14.5l6.4 9.5M24.4 14.5L18 24" fill="none" stroke="#fff" strokeWidth={3.1} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="UX Sherlock home">
      <LogoMark />
      UX Sherlock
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
