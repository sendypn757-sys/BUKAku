import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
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
  // Buku dimuat dari server setelah halaman tampil; jika gagal, data contoh dipakai
  useEffect(() => {
    api('/books').then((list) => { if (Array.isArray(list) && list.length) { books.splice(0, books.length, ...list); refresh((n) => n + 1) } }).catch(() => {})
  }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const login = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u) }
  const change = (id, d) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }))
  const count = Object.values(cart).reduce((a, b) => a + b, 0)

  if (pathname === '/masuk') return <Auth login={login} />
  return (
    <div className="min-h-screen flex flex-col">
      <Header count={count} user={user} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home add={change} />} />
          <Route path="/kategori" element={<Kategori add={change} />} />
          <Route path="/buku/:id" element={<Detail add={change} user={user} />} />
          <Route path="/tentang" element={<Tentang />} />
          <Route path="/keranjang" element={<Cart cart={cart} change={change} />} />
          <Route path="/checkout" element={<Checkout cart={cart} clear={() => setCart({})} />} />
          <Route path="/pesanan" element={<Orders add={change} />} />
          <Route path="/profil" element={<Profile user={user} logout={() => login(null)} update={(p) => login({ ...user, ...p })} />} />
          <Route path="/admin" element={<Admin user={user} />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
