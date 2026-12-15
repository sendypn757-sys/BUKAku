import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import Home from './Home'
import Cart from './Cart'
import Detail from './Detail'
import Checkout from './Checkout'
import Auth from './Auth'
import Admin from './Admin'
import { Orders } from './Account'
import Profile from './Profile'

export default function App() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '{}'))
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart])
  const login = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u) }
  const change = (id, d) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }))
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-4 py-3 border-b border-emas">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-marun">
          <img src="/logo.png" alt="" className="w-10 h-10 rounded-lg" />BUKAku
        </Link>
        <nav className="flex gap-4 font-medium">
          <Link to="/keranjang" className="py-2">Keranjang ({count})</Link>
          {user?.role === 'admin' && <Link to="/admin" className="py-2">Admin</Link>}
          <Link to={user ? '/profil' : '/masuk'} className="py-2">{user ? user.name : 'Masuk'}</Link>
        </nav>
      </header>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home add={(id) => change(id, 1)} />} />
          <Route path="/keranjang" element={<Cart cart={cart} change={change} />} />
          <Route path="/buku/:id" element={<Detail add={(id) => change(id, 1)} user={user} />} />
          <Route path="/checkout" element={<Checkout cart={cart} clear={() => setCart({})} />} />
          <Route path="/admin" element={<Admin user={user} />} />
          <Route path="/masuk" element={<Auth login={login} />} />
          <Route path="/pesanan" element={<Orders />} />
          <Route path="/profil" element={<Profile user={user} logout={() => login(null)} update={(p) => login({ ...user, ...p })} />} />
        </Routes>
      </main>
      <footer className="bg-cokelat text-krem p-6 text-sm border-t-4 border-emas">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-4">
          <div><p className="font-semibold">BUKAku</p><p>Toko buku online (proyek UAS Multimedia).</p></div>
          <div><p className="font-semibold">Cara belanja</p><ol className="list-decimal ml-5"><li>Pilih buku</li><li>Masukkan keranjang</li><li>Bayar</li><li>Buku dikirim</li></ol></div>
          <div><p className="font-semibold">Pembayaran</p><p>QRIS, e-wallet, dan virtual account lewat Midtrans (mode uji).</p></div>
        </div>
        <p className="mt-4 text-center">© 2026 BUKAku</p>
      </footer>
    </div>
  )
}
