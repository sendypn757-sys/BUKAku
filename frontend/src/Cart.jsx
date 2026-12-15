import { Link } from 'react-router-dom'
import { books, rupiah } from './data'

export default function Cart({ cart, change }) {
  const items = books.filter((b) => cart[b.id] > 0)
  const total = items.reduce((sum, b) => sum + b.price * cart[b.id], 0)
  return (
    <section className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl mb-4">Keranjang belanja</h1>
      {items.length === 0 && <p>Keranjang masih kosong. <Link to="/" className="underline">Pilih buku</Link></p>}
      {items.map((b) => (
        <div key={b.id} className="flex items-center justify-between gap-3 border-b py-3">
          <div><p className="font-semibold">{b.title}</p><p>{rupiah(b.price)}</p></div>
          <div className="flex items-center gap-2">
            <button aria-label="Kurangi" onClick={() => change(b.id, -1)} className="border rounded w-11 h-11">−</button>
            <span>{cart[b.id]}</span>
            <button aria-label="Tambah" onClick={() => change(b.id, 1)} className="border rounded w-11 h-11">+</button>
          </div>
        </div>
      ))}
      {items.length > 0 && <p className="text-right font-bold mt-4">Total: {rupiah(total)}</p>}
      {items.length > 0 && <Link to="/checkout" className="btn block text-center mt-3">Checkout</Link>}
    </section>
  )
}
