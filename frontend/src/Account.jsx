import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from './api'
import { rupiah } from './data'

const loadSnap = (clientKey) => new Promise((ok, no) => {
  if (window.snap) return ok()
  const s = document.createElement('script')
  s.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
  s.setAttribute('data-client-key', clientKey)
  s.onload = ok
  s.onerror = () => no(new Error('Gagal memuat halaman pembayaran. Cek koneksi internet.'))
  document.head.appendChild(s)
})

export function Orders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const load = () => api('/orders').then(setOrders).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  const check = async (id) => { try { await api(`/orders/${id}/sync`, {}) } catch (e) { setError(e.message) } load() }
  const pay = async (id) => {
    setError('')
    try {
      const { token, clientKey } = await api(`/orders/${id}/pay`, {})
      await loadSnap(clientKey)
      window.snap.pay(token, { onSuccess: () => check(id), onPending: () => check(id), onClose: () => check(id) })
    } catch (e) { setError(e.message) }
  }
  return (
    <section className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl mb-4">Riwayat pesanan</h1>
      {error && <p role="alert">{error}</p>}
      {!error && !orders.length && <p>Belum ada pesanan. <Link to="/" className="underline">Mulai belanja</Link></p>}
      {orders.map((o) => (
        <article key={o.no} className="bg-white rounded-xl p-4 mb-3">
          <p className="font-semibold">{o.no}</p><p>{o.status}{o.resi && ` · Resi: ${o.resi}`}</p><p>{rupiah(o.total)}</p>
          {o.status === 'Menunggu pembayaran' && (
            <div className="flex gap-2 mt-2">
              <button onClick={() => pay(o.id)} className="btn">Bayar sekarang</button>
              <button onClick={() => check(o.id)} className="border border-marun rounded-lg px-4 py-3">Cek status</button>
            </div>
          )}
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
