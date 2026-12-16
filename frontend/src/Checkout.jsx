import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from './api'
import { books, rupiah } from './data'
import Cover from './Cover'

export default function Checkout({ cart, clear }) {
  const go = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [me, setMe] = useState({})
  useEffect(() => { api('/me').then(setMe).catch(() => {}) }, [])
  const items = books.filter((b) => cart[b.id] > 0)
  const subtotal = items.reduce((s, b) => s + b.price * cart[b.id], 0)
  if (!items.length) return <p className="p-4 max-w-6xl mx-auto">Keranjang kosong. <Link to="/" className="underline">Pilih buku</Link></p>
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true)
    const body = { ...Object.fromEntries(new FormData(e.target)), items: items.map((i) => ({ id: i.id, qty: cart[i.id] })) }
    try {
      const r = await api('/orders', body)
      clear()
      go(`/pesanan?bayar=${r.no.replace('BKK-', '')}`)
    } catch (err) { setError(err.message); setBusy(false) }
  }
  return (
    <form key={me.email} onSubmit={submit} className="max-w-6xl mx-auto p-4">
      <nav aria-label="Jejak halaman" className="text-sm mb-3"><Link to="/" className="text-marun">Beranda</Link> › <Link to="/keranjang" className="text-marun">Keranjang</Link> › Checkout</nav>
      <h1 className="text-3xl">Checkout</h1>
      <p className="mb-5">Selesaikan pemesanan Anda.</p>
      <div className="grid lg:grid-cols-[1fr_360px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="card p-5 flex flex-col gap-3">
            <h2 className="text-xl">Alamat Pengiriman</h2>
            <input required name="recipient" defaultValue={me.name} aria-label="Nama penerima" placeholder="Nama penerima" className="field" />
            <input required name="phone" type="tel" defaultValue={me.phone} aria-label="Nomor telepon" placeholder="Nomor telepon" className="field" />
            <textarea required name="address" defaultValue={me.address} aria-label="Alamat lengkap" placeholder="Alamat lengkap (jalan, RT/RW, kecamatan, kota, kode pos)" className="field min-h-24" />
            <p className="text-sm">Tersimpan otomatis dari <Link to="/profil" className="underline text-marun">profil</Link> Anda.</p>
          </section>
          <section className="card p-5">
            <h2 className="text-xl mb-2">Pengiriman</h2>
            <label className="flex items-center gap-3 border-2 border-marun rounded-lg p-3 bg-krem"><input type="radio" checked readOnly className="w-5 h-5" />Kurir toko (contoh) — {rupiah(15000)}</label>
          </section>
          <section className="card p-5">
            <h2 className="text-xl mb-2">Metode Pembayaran</h2>
            <p>Pilih QRIS, e-wallet, atau virtual account di jendela pembayaran Midtrans setelah pesanan dibuat.</p>
            <p className="text-sm mt-1">Ini mode uji, jadi tidak ada uang sungguhan yang terpotong.</p>
          </section>
        </div>
        <aside className="card p-5 flex flex-col gap-2">
          <h2 className="text-xl mb-2">Ringkasan Pesanan</h2>
          {items.map((b) => (
            <div key={b.id} className="flex items-center gap-3"><Cover title={b.title} src={b.cover_url} w="w-9" mini /><div className="flex-1"><p className="font-medium">{b.title}</p><p className="text-sm">{cart[b.id]}x</p></div><p>{rupiah(b.price * cart[b.id])}</p></div>))}
          <div className="flex justify-between border-t pt-2 mt-2"><span>Subtotal</span><span>{rupiah(subtotal)}</span></div>
          <div className="flex justify-between"><span>Ongkir</span><span>{rupiah(15000)}</span></div>
          <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total Pembayaran</span><span className="text-marun">{rupiah(subtotal + 15000)}</span></div>
          {error && <p role="alert" className="text-red-700 bg-red-50 rounded-lg p-3">{error} <Link to="/masuk" className="underline">Masuk</Link></p>}
          <button disabled={busy} className="btn mt-2 disabled:opacity-60">{busy ? 'Memproses...' : 'Buat Pesanan dan Bayar →'}</button>
          <Link to="/keranjang" className="text-center text-marun underline py-2">← Kembali ke Keranjang</Link>
          <p className="text-xs text-center">✓ Pembayaran aman · ✓ Buku 100% original</p>
        </aside>
      </div>
    </form>
  )
}
