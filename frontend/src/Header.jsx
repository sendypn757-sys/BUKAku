import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CartIcon, SearchIcon, UserIcon } from './Icons'

export default function Header({ count, user }) {
  const [q, setQ] = useState('')
  const go = useNavigate()
  const search = (e) => { e.preventDefault(); go(`/?q=${encodeURIComponent(q)}`) }
  const link = ({ isActive }) => `px-3 py-3 whitespace-nowrap border-b-2 ${isActive ? 'border-marun text-marun font-semibold' : 'border-transparent'}`
  return (
    <header className="bg-white border-b border-cokelat/15">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="" className="w-11 h-11 rounded-lg" />
          <span className="leading-tight">
            <span className="block font-bold text-xl text-marun serif">BUKA<span className="text-emas">ku</span></span>
            <span className="block text-xs">Toko Buku Online</span>
          </span>
        </Link>
        <form onSubmit={search} role="search" className="order-last md:order-none w-full md:flex-1 md:max-w-xl flex bg-white border border-cokelat/25 rounded-lg overflow-hidden">
          <input aria-label="Cari judul buku" placeholder="Cari judul, penulis, atau kategori" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 min-w-0 px-3 py-3 outline-none" />
          <button aria-label="Cari" className="bg-marun text-krem px-4 hover:bg-tua"><SearchIcon /></button>
        </form>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link to="/keranjang" className="py-2 flex items-center gap-1"><CartIcon />Keranjang <span key={count} className="pop">({count})</span></Link>
          {user?.role === 'admin' && <Link to="/admin" className="py-2">Admin</Link>}
          <Link to={user ? '/profil' : '/masuk'} className="py-2 flex items-center gap-1"><UserIcon />{user ? user.name : 'Masuk / Daftar'}</Link>
        </div>
      </div>
      <nav aria-label="Menu utama" className="border-t border-cokelat/15">
        <div className="max-w-6xl mx-auto px-4 flex overflow-x-auto md:justify-center">
          <NavLink to="/" end className={link}>Beranda</NavLink>
          <NavLink to="/kategori" className={link}>Kategori</NavLink>
          {user && <NavLink to="/pesanan" className={link}>Pesanan Saya</NavLink>}
          <NavLink to="/tentang" className={link}>Tentang Kami</NavLink>
        </div>
      </nav>
    </header>
  )
}
