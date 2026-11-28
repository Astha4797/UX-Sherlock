import { Link } from 'react-router-dom'
import { Blobs } from '../components/ui'

export function Help() {
  return (
    <div style={{ position: 'relative' }}>
      <Blobs preset="soft" />
      <div className="wrap prose" style={{ position: 'relative', paddingTop: 32, paddingBottom: 40 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Help</div>
        <h1 className="h1">How UX Sherlock works</h1>
        <h2>A case, step by step</h2>
        <ol>
          <li><b>Scene.</b> Use a small, working app with a hidden problem. We time how long you take.</li>
          <li><b>Evidence.</b> Look at where people tapped (heatmap), where they dropped off (funnel) and what they said.</li>
          <li><b>Culprit.</b> Point at the broken part and pick the UX law it breaks. Wrong guesses are leads, not fails.</li>
          <li><b>Fix.</b> Choose up to 2 changes. The app updates live.</li>
          <li><b>Test.</b> Try your fix yourself, then run a simulated A/B test with thousands of people.</li>
        </ol>
        <p>Stuck? Ask Sherlock. Hints come in three small steps: a nudge, a clue, then a strong clue. Sherlock never gives the answer away.</p>
        <h2 id="simulated">Is the data real?</h2>
        <p>No. The apps, people, quotes, heatmaps, funnels and test results are <b>simulated</b>, and we label them that way everywhere. The numbers are made up to match patterns reported in published UX research, so the lessons hold, but they are not measurements of real products.</p>
        <p>Your own numbers (your time, your taps) are real. They stay in your browser.</p>
        <h2>Points and ranks</h2>
        <p>Each case is worth up to 120 points. Hints, wrong guesses and extra test runs lower it a little. Ranks go Rookie → Detective → Inspector → Sherlock.</p>
        <h2>Accessibility</h2>
        <p>Every case can be played with a keyboard: parts of the screen can be chosen from a list, and every chart has a text summary. You can turn off motion in your <Link to="/casebook">Casebook</Link>. Tell us about anything that gets in your way.</p>
      </div>
    </div>
  )
}

export function Privacy() {
  return (
    <div className="wrap prose" style={{ paddingTop: 32, paddingBottom: 40 }}>
      <div className="eyebrow" style={{ marginBottom: 10 }}>Privacy</div>
      <h1 className="h1">Your data stays with you</h1>
      <p style={{ marginTop: 16 }}>UX Sherlock has no accounts yet, no ads and no tracking scripts. Your progress (cases, points, mastery) is saved only in your own browser’s local storage. Clearing your browser data, or using Reset in the Casebook, removes it.</p>
      <p>Our host, Vercel, keeps standard server logs to run the site. We do not sell or share data. This follows the spirit of India’s Digital Personal Data Protection Act, 2023: collect nothing we don’t need.</p>
      <p className="small muted">Last updated 28 November 2026.</p>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="wrap" style={{ padding: '80px 16px', textAlign: 'center' }}>
      <div className="eyebrow" style={{ marginBottom: 10 }}>404</div>
      <h1 className="h1" style={{ marginBottom: 10 }}>This page has gone missing</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Even Sherlock couldn’t find it. Try a case instead.</p>
      <Link to="/cases" className="btn btn-primary">Go to cases</Link>
    </div>
  )
}
