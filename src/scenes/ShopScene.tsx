import { useState } from 'react'
import { Search, ShoppingBag, ShoppingCart, Sparkles, Home, LayoutGrid, User, X, ChevronRight, Tag } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

const ITEMS = [
  { id: 'atta', name: 'Whole wheat atta', size: '5 kg', price: 289, emoji: '🌾' },
  { id: 'dal', name: 'Toor dal', size: '1 kg', price: 159, emoji: '🫘' },
  { id: 'paneer', name: 'Fresh paneer', size: '200 g', price: 90, emoji: '🧀' },
  { id: 'chai', name: 'Masala chai', size: '250 g', price: 140, emoji: '🍵' },
]

export function ShopScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [cart, setCart] = useState<string[]>([])
  const [view, setView] = useState<'shop' | 'cart' | 'offers'>('shop')
  const [bounce, setBounce] = useState(0)
  const total = cart.reduce((s, id) => s + (ITEMS.find((i) => i.id === id)?.price ?? 0), 0)
  const joyName = has('rename') ? 'My Joy Basket' : 'Joy'

  const openCart = () => {
    setView('cart')
    if (cart.length) onEvent?.('done')
  }

  if (view !== 'shop') {
    return (
      <div className="app">
        <StatusBar />
        <div className="app-head">
          <span className="app-title">{view === 'cart' ? (has('cart-icon') || has('view-cart-bar') ? 'Your cart' : 'Your Joy Basket') : "Today's offers"}</span>
          <button type="button" aria-label="Close" onClick={() => setView('shop')} style={{ background: '#f3f5f9', border: 0, borderRadius: 10, width: 32, height: 32, display: 'grid', placeItems: 'center' }}>
            <X size={17} />
          </button>
        </div>
        <div className="app-body">
          {view === 'offers' ? (
            <>
              <div className="app-card" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Tag size={16} color="#ef4f4c" /> 10% off on all dals</div>
              <div className="app-card" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Tag size={16} color="#ef4f4c" /> Free delivery above ₹199</div>
              <p style={{ fontSize: 12.5, color: '#6b7280' }}>Looking for your cart? Not here.</p>
            </>
          ) : cart.length === 0 ? (
            <p style={{ color: '#6b7280' }}>Nothing here yet.</p>
          ) : (
            <>
              {cart.map((id, i) => {
                const it = ITEMS.find((x) => x.id === id)!
                return (
                  <div key={i} className="app-card" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{it.emoji} {it.name}</span>
                    <b>₹{it.price}</b>
                  </div>
                )
              })}
              <button type="button" className="app-btn" style={{ marginTop: 'auto' }}>Checkout · ₹{total}</button>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <StatusBar />
      <div className="app-head" data-el="header">
        <span className="app-title" style={{ color: '#1faf68' }}>DailyBasket</span>
        {has('cart-icon') ? (
          <button type="button" data-el="top-icon" onClick={openCart} aria-label={`Cart, ${cart.length} items`} style={{ background: 'none', border: 0, position: 'relative', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 12 }}>
            <ShoppingCart size={21} /> Cart
            {cart.length > 0 && <span style={{ position: 'absolute', top: -6, left: 12, background: '#ef4f4c', color: '#fff', borderRadius: 99, fontSize: 10, minWidth: 16, height: 16, display: 'grid', placeItems: 'center' }}>{cart.length}</span>}
          </button>
        ) : (
          <button type="button" data-el="top-icon" onClick={() => setView('offers')} aria-label="Bag" style={{ background: 'none', border: 0 }}>
            <ShoppingBag size={21} />
          </button>
        )}
      </div>
      <div className="app-body" style={{ paddingBottom: 8 }}>
        <div data-el="search" style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#f3f5f9', borderRadius: 12, padding: '9px 12px', color: '#8a909c', fontSize: 13 }}>
          <Search size={16} /> Search atta, dal, milk…
        </div>
        <div data-el="products" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ITEMS.map((it) => (
            <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 12, border: '1px solid #eef0f4' }}>
              <span style={{ fontSize: 24, width: 40, height: 40, background: '#f6f7f9', borderRadius: 10, display: 'grid', placeItems: 'center' }} aria-hidden>{it.emoji}</span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 13.5 }}>{it.name}</span>
                <span style={{ fontSize: 12, color: '#6b7280' }}>{it.size} · ₹{it.price}</span>
              </span>
              <button
                type="button"
                onClick={() => { setCart((c) => [...c, it.id]); setBounce((b) => b + 1) }}
                style={{ border: '1.5px solid #1faf68', color: '#1faf68', background: '#fff', borderRadius: 9, padding: '5px 12px', fontWeight: 700, fontSize: 12.5 }}
              >
                Add
              </button>
            </div>
          ))}
        </div>
        {has('tutorial') && cart.length > 0 && (
          <div style={{ background: '#14161c', color: '#fff', fontSize: 12, borderRadius: 10, padding: '8px 10px' }}>Tip: your cart lives in “{joyName}”, bottom left ✨</div>
        )}
      </div>
      <div style={{ marginTop: 'auto', position: 'sticky', bottom: 0, background: '#fff' }}>
        {has('view-cart-bar') && cart.length > 0 && (
          <button type="button" onClick={openCart} style={{ margin: '0 12px 8px', width: 'calc(100% - 24px)', border: 0, borderRadius: 12, background: '#1faf68', color: '#fff', padding: '11px 14px', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13.5 }}>
            <span>{cart.length} item{cart.length > 1 ? 's' : ''} · ₹{total}</span>
            <span style={{ display: 'flex', alignItems: 'center' }}>View cart <ChevronRight size={16} /></span>
          </button>
        )}
        <nav data-el="tabbar" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderTop: '1px solid #eef0f4', padding: '8px 4px 14px' }} aria-label="App tabs">
          <button type="button" data-el="joy" onClick={openCart} style={{ background: 'none', border: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 10.5, color: '#8c7bff', fontWeight: 600 }}>
            <span key={has('animate') ? bounce : 0} style={{ display: 'inline-block', animation: has('animate') && bounce ? 'bob 0.6s 2' : undefined }}><Sparkles size={19} /></span>
            {joyName}
          </button>
          {[{ n: 'Home', I: Home }, { n: 'Categories', I: LayoutGrid }, { n: 'Account', I: User }].map(({ n, I }) => (
            <button key={n} type="button" style={{ background: 'none', border: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 10.5, color: n === 'Home' ? '#1faf68' : '#8a909c', fontWeight: 600 }}>
              <I size={19} /> {n}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
