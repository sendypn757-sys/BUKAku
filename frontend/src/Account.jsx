import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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

const TABS = [['Semua', null], ['Menunggu pembayaran', ['Menunggu pembayaran']], ['Dikemas', ['Dibayar', 'Dikemas']], ['Dikirim', ['Dikirim']], ['Selesai', ['Selesai']], ['Dibatalkan', ['Dibatalkan']]]
const BADGE = { 'Menunggu pembayaran': 'bg-amber-100 text-amber-900', Dibayar: 'bg-sky-100 text-sky-900', Dikemas: 'bg-sky-100 text-sky-900', Dikirim: 'bg-blue-100 text-blue-900', Selesai: 'bg-green-100 text-green-900', Dibatalkan: 'bg-red-100 text-red-900' }
const STEPS = ['Dibayar', 'Dikemas', 'Dikirim', 'Selesai']

export function Orders({ add }) {
  const [orders, setOrders] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [params, setParams] = useSearchParams()
  const auto = useRef(false)
  const go = useNavigate()
  const load = () => api('/orders').then((o) => { setOrders(o); setLoaded(true) }).catch((e) => { setError(e.message); setLoaded(true) })
  useEffect(() => { load() }, [])
  const check = async (id) => {
    try {
      const r = await api(`/orders/${id}/sync`, {})
      if (r.status === 'Dibayar') setNotice('Pembayaran berhasil. Terima kasih sudah berbelanja di BUKAku!')
    } catch (e) { setError(e.message) }
    load()
  }
  const pay = async (id) => {
    setError(''); setNotice('')
    try {
      const { token, clientKey } = await api(`/orders/${id}/pay`, {})
      await loadSnap(clientKey)
      window.snap.pay(token, { onSuccess: () => check(id), onPending: () => check(id), onClose: () => check(id) })
    } catch (e) { setError(e.message) }
  }
  useEffect(() => {
    const id = Number(params.get('bayar'))
    if (id && loaded && !auto.current) { auto.current = true; setParams({}, { replace: true }); pay(id) }
  }, [loaded])
  const again = (o) => { o.items.forEach((i) => add(i.id, i.qty)); go('/keranjang') }
  const shown = orders.filter((o) => !TABS[tab][1] || TABS[tab][1].includes(o.status))
  return (
    <section className="max-w-4xl mx-auto p-4">
      <nav aria-label="Jejak halaman" className="text-sm mb-3"><Link to="/" className="text-marun">Beranda</Link> › <Link to="/profil" className="text-marun">Akun Saya</Link> › Riwayat Pesanan</nav>
      <h1 className="text-3xl">Riwayat Pesanan</h1>
      <p className="mb-4">Pantau status pengiriman dan lihat daftar transaksi pembelian bukumu.</p>
      <div role="tablist" className="flex overflow-x-auto border-b border-emas/50 mb-4">
        {TABS.map(([name], i) => (
          <button key={name} role="tab" aria-selected={i === tab} onClick={() => setTab(i)}
            className={`px-4 py-3 whitespace-nowrap border-b-2 ${i === tab ? 'border-marun text-marun font-semibold' : 'border-transparent'}`}>{name}</button>))}
      </div>
      {notice && <p role="status" className="bg-green-100 text-green-900 rounded-lg p-3 mb-3">{notice}</p>}
      {error && <p role="alert" className="bg-red-50 text-red-700 rounded-lg p-3 mb-3">{error}</p>}
      {loaded && !error && !shown.length && <div className="card p-6 text-center"><p className="mb-3">Belum ada pesanan di sini.</p><Link to="/" className="btn inline-block">Mulai belanja</Link></div>}
      {shown.map((o) => (
        <article key={o.id} className="card mb-3 overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-2 bg-krem px-4 py-2 text-sm border-b border-emas/30">
            <span>{new Date(o.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · No. {o.no}</span>
            <span className={`rounded-full px-3 py-1 font-medium ${BADGE[o.status]}`}>{o.status}</span>
          </header>
          <div className="p-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              {o.items.map((i) => <p key={i.id}>{i.title} <span className="text-sm">({i.qty} x {rupiah(i.price)})</span></p>)}
              {o.resi && <p className="text-sm mt-1">Nomor resi: <strong>{o.resi}</strong></p>}
              {STEPS.includes(o.status) && (
                <ol className="flex gap-2 mt-2 text-xs" aria-label="Tahap pesanan">
                  {STEPS.map((s, i) => <li key={s} className={`rounded-full px-2 py-1 ${i <= STEPS.indexOf(o.status) ? 'bg-marun text-krem' : 'bg-krem border'}`}>{s}</li>)}
                </ol>)}
            </div>
            <div className="text-right"><p className="text-sm">Total Belanja</p><p className="text-xl font-bold text-marun">{rupiah(o.total)}</p>
              <div className="flex gap-2 mt-2 justify-end">
                {o.status === 'Menunggu pembayaran' && <><button onClick={() => pay(o.id)} className="btn">Bayar Sekarang</button><button onClick={() => check(o.id)} className="border border-marun rounded-lg px-4 py-3">Cek status</button></>}
                {['Selesai', 'Dibatalkan'].includes(o.status) && <button onClick={() => again(o)} className="btn">Beli Lagi</button>}
              </div>
            </div>
          </div>
        </article>))}
    </section>
  )
}
