import { useEffect, useState } from 'react'
import { api } from './api'
import { Link, useNavigate } from 'react-router-dom'
import { books, rupiah } from './data'

export default function Checkout({ cart, clear }) {
  const go = useNavigate()
  const [error, setError] = useState('')
  const [me, setMe] = useState({})
  useEffect(() => { api('/me').then(setMe).catch(() => {}) }, [])
  const items = books.filter((b) => cart[b.id] > 0)
  const total = items.reduce((s, b) => s + b.price * cart[b.id], 0) + 15000
  if (!items.length) return <p className="p-4">Keranjang kosong. <Link to="/" className="underline">Pilih buku</Link></p>
  const submit = async (e) => {
    e.preventDefault()
    const body = { ...Object.fromEntries(new FormData(e.target)), items: items.map((i) => ({ id: i.id, qty: cart[i.id] })) }
    try { await api('/orders', body); clear() } catch (err) { return setError(err.message) }
    go('/pesanan')
  }
  return (
    <form key={me.email} onSubmit={submit} className="max-w-md mx-auto p-4 flex flex-col gap-3">
      <h1 className="text-2xl">Checkout</h1>
      <input required name="recipient" defaultValue={me.name} placeholder="Nama penerima" className="field" />
      <input required name="phone" defaultValue={me.phone} type="tel" placeholder="Nomor telepon" className="field" />
      <textarea name="address" defaultValue={me.address} required placeholder="Alamat lengkap" className="field" />
      <p>Ongkir (contoh): {rupiah(15000)}</p>
      <p className="font-bold">Total: {rupiah(total)}</p>
      {error && <p role="alert" className="text-red-700">{error} <Link to="/masuk" className="underline">Masuk</Link></p>}
      <button className="btn">Buat pesanan</button>
    </form>
  )
}
