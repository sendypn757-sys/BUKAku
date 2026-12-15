import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from './api'
import { rupiah } from './data'

export function Orders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { api('/orders').then(setOrders).catch((e) => setError(e.message)) }, [])
  return (
    <section className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl mb-4">Riwayat pesanan</h1>
      {error && <p role="alert">{error}</p>}
      {!error && !orders.length && <p>Belum ada pesanan. <Link to="/" className="underline">Mulai belanja</Link></p>}
      {orders.map((o) => (
        <article key={o.no} className="bg-white rounded-xl p-4 mb-3">
          <p className="font-semibold">{o.no}</p><p>{o.status}</p><p>{rupiah(o.total)}</p>
        </article>
      ))}
    </section>
  )
}

export function Profile({ user, logout }) {
  if (!user) return <p className="p-4">Kamu belum masuk. <Link to="/masuk" className="underline">Masuk</Link></p>
  return (
    <section className="max-w-md mx-auto p-4 flex flex-col gap-3">
      <h1 className="text-2xl">Profil</h1>
      <p>{user.name}</p><p>{user.email}</p>
      <Link to="/pesanan" className="underline">Riwayat pesanan</Link>
      <button onClick={logout} className="btn">Keluar</button>
    </section>
  )
}
