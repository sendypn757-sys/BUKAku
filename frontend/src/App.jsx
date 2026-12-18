import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import Home from './Home'
import Kategori from './Kategori'
import Cart from './Cart'
import Detail from './Detail'
import Checkout from './Checkout'
import Auth from './Auth'
import Admin from './Admin'
import { Orders } from './Account'
import Profile from './Profile'
import Tentang from './Tentang'
import { api } from './api'
import { books } from './data'

export default function App() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '{}'))
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [, refresh] = useState(0)
  const { pathname } = useLocation()
  const go = useNavigate()
  // Buku dimuat dari server setelah halaman tampil; jika gagal, data contoh dipakai
  useEffect(() => {
    api('/books').then((list) => { if (Array.isArray(list) && list.length) { books.splice(0, books.length, ...list); refresh((n) => n + 1) } }).catch(() => {})
  }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const login = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u) }
  const change = (id, d) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }))
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1800)
    return () => clearTimeout(t)
  }, [toast])
  const addBook = (id, q = 1) => { change(id, q); if (q > 0) setToast({ id: Date.now(), msg: 'Ditambahkan ke keranjang' }) }
  const count = Object.values(cart).reduce((a, b) => a + b, 0)

  if (pathname === '/masuk') return <Auth login={login} />
  if (pathname.startsWith('/admin')) return <Admin user={user} logout={() => { login(null); go('/') }} />
  return (
    <div className="min-h-screen flex flex-col">
      <Header count={count} user={user} />
      <main key={pathname} className="flex-1 page-enter">
        <Routes>
          <Route path="/" element={<Home add={addBook} />} />
          <Route path="/kategori" element={<Kategori add={addBook} />} />
          <Route path="/buku/:id" element={<Detail add={addBook} user={user} />} />
          <Route path="/tentang" element={<Tentang />} />
          <Route path="/keranjang" element={<Cart cart={cart} change={change} />} />
          <Route path="/checkout" element={<Checkout cart={cart} clear={() => setCart({})} />} />
          <Route path="/pesanan" element={<Orders add={addBook} />} />
          <Route path="/profil" element={<Profile user={user} logout={() => login(null)} update={(p) => login({ ...user, ...p })} />} />
        </Routes>
      </main>
      <Footer />
      {toast && <div key={toast.id} role="status" className="toast">{toast.msg}</div>}
    </div>
  )
}
