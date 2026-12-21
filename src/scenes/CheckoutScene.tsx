import { useState } from 'react'
import { ChevronLeft, ChevronDown, ChevronRight, Smartphone, Landmark, Wallet, Clock, CalendarRange, Gift, Star, QrCode, CheckCircle2, Timer, BadgePercent, Signal } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

/* Rechargo: a fictional Indian mobile recharge app. Warm orange. */

function CardArt({ tone }: { tone: 'navy' | 'teal' }) {
  const [a, b] = tone === 'navy' ? ['#2b3a67', '#4b5fa8'] : ['#0f766e', '#22a39a']
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden>
      <defs>
        <linearGradient id={`ca-${tone}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="28" height="20" rx="4" fill={`url(#ca-${tone})`} />
      <rect x="4" y="6" width="6" height="5" rx="1.2" fill="#f5c451" />
      <rect x="4" y="14" width="12" height="1.8" rx="0.9" fill="#fff" opacity="0.7" />
      <circle cx="20" cy="15" r="2.4" fill="#fff" opacity="0.55" />
      <circle cx="23" cy="15" r="2.4" fill="#fff" opacity="0.35" />
    </svg>
  )
}

type Opt = { id: string; label: string; sub: string; art: React.ReactNode; bg: string }
const ico = (I: typeof Smartphone, color: string) => <I size={17} color={color} strokeWidth={2.2} aria-hidden />
const OPTIONS: Opt[] = [
  { id: 'upi', label: 'UPI', sub: 'Pay with any UPI app', art: ico(Smartphone, '#6d4aff'), bg: '#f0ebff' },
  { id: 'credit', label: 'Credit card', sub: 'Visa, Mastercard, RuPay', art: <CardArt tone="navy" />, bg: '#eef1fa' },
  { id: 'debit', label: 'Debit card', sub: 'All major banks', art: <CardArt tone="teal" />, bg: '#e8f6f4' },
  { id: 'netbanking', label: 'Net banking', sub: '50+ banks', art: ico(Landmark, '#2563eb'), bg: '#e8f0ff' },
  { id: 'wallet', label: 'Wallet', sub: 'Use your wallet balance', art: ico(Wallet, '#0e9f6e'), bg: '#e3f6ec' },
  { id: 'paylater', label: 'Pay later', sub: 'Pay in 15 days', art: ico(Clock, '#d97706'), bg: '#fff4d9' },
  { id: 'emi', label: 'EMI', sub: 'From ₹117/month', art: ico(CalendarRange, '#db2777'), bg: '#fde8f1' },
  { id: 'gift', label: 'Gift card', sub: 'Redeem a Rechargo gift card', art: ico(Gift, '#e11d48'), bg: '#fde9ec' },
  { id: 'points', label: 'Reward points', sub: 'Use points from past recharges', art: ico(Star, '#ea580c'), bg: '#ffeee3' },
  { id: 'qr', label: 'Scan a QR', sub: 'Pay from another phone', art: ico(QrCode, '#16a34a'), bg: '#e6f7ea' },
]
const TOP = ['upi', 'debit', 'credit']

function PlanArt() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden>
      <circle cx="23" cy="23" r="23" fill="#ffe7d6" />
      <rect x="15" y="9" width="16" height="28" rx="4" fill="#fff" stroke="#f08a3c" strokeWidth="2" />
      <rect x="20" y="32" width="6" height="1.8" rx="0.9" fill="#f08a3c" />
      <rect x="19" y="23" width="2.4" height="5" rx="1" fill="#f6b26b" />
      <rect x="22.4" y="20" width="2.4" height="8" rx="1" fill="#f08a3c" />
      <rect x="25.8" y="16" width="2.4" height="12" rx="1" fill="#e2541c" />
    </svg>
  )
}

export function CheckoutScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [sel, setSel] = useState<string | null>(has('default-upi') ? 'upi' : null)
  const [more, setMore] = useState(false)
  const [done, setDone] = useState(false)

  const shown = has('top3') && !more ? OPTIONS.filter((o) => TOP.includes(o.id)) : OPTIONS

  return (
    <div className="app tf">
      <StatusBar />
      <div className="tf-head" data-el="header">
        <span className="tf-back"><ChevronLeft size={18} aria-hidden /></span>
        <div className="tf-head-mid">
          <div className="tf-title">Payment</div>
          <div className="tf-addr">Prepaid · 98765 43210</div>
        </div>
        <span className="tf-logo" aria-label="Rechargo">r</span>
      </div>
      <div className="app-body tf-body">
        {has('timer') && (
          <div className="tf-timer">
            <Timer size={15} /> Hurry! Offer ends in 02:59
          </div>
        )}
        <div className="tf-card tf-order" data-el="order">
          <PlanArt />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="tf-item">28-day plan</div>
            <div className="tf-meta"><Signal size={12} aria-hidden /> 2 GB/day</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="tf-price">₹349</div>
            <div className="tf-free">No extra fee</div>
          </div>
        </div>
        <div className="tf-coupon" data-el="coupon">
          <span className="tf-coupon-ico"><BadgePercent size={15} aria-hidden /></span>
          <div style={{ flex: 1 }}>
            <b>RECHARGE20 applied</b>
            <div>₹20 cashback after you pay</div>
          </div>
        </div>
        <div className="tf-card tf-pay-list" data-el="payments">
          <div className="tf-section">Choose a payment method</div>
          {shown.map((o) => (
            <button key={o.id} type="button" className={`tf-opt ${sel === o.id ? 'on' : ''}`} onClick={() => setSel(o.id)} aria-pressed={sel === o.id}>
              <span className="tf-opt-art" style={{ background: o.bg }}>{o.art}</span>
              <span className="tf-opt-text">
                <span className="tf-opt-label">
                  {o.label}
                  {has('default-upi') && o.id === 'upi' && <span className="tf-badge">Most used</span>}
                </span>
                {has('icons') && <span className="tf-opt-sub">{o.sub}</span>}
              </span>
              <span className="tf-radio" />
            </button>
          ))}
          {has('top3') && !more && (
            <button type="button" className="tf-more" onClick={() => setMore(true)}>
              <ChevronDown size={16} /> More ways to pay (7)
            </button>
          )}
        </div>
      </div>
      <div className={`tf-paybar ${has('bigger-pay') ? 'big' : ''}`} data-el="pay">
        <div className="tf-total">
          <b>₹349</b>
          <span>Total</span>
        </div>
        <button
          type="button"
          className="tf-paybtn"
          disabled={!sel}
          onClick={() => {
            setDone(true)
            onEvent?.('done')
          }}
        >
          Pay ₹349 <ChevronRight size={16} aria-hidden />
        </button>
      </div>
      {done && (
        <div className="app-toast" role="status">
          <CheckCircle2 size={18} color="#1faf68" /> Recharge done! Your ₹349 plan is active.
        </div>
      )}
    </div>
  )
}
