import { Link } from 'react-router-dom'
import { books, rupiah } from './data'
import Cover from './Cover'

export default function Cart({ cart, change }) {
  const items = books.filter((b) => cart[b.id] > 0)
  const subtotal = items.reduce((sum, b) => sum + b.price * cart[b.id], 0)
  return (
    <section className="max-w-6xl mx-auto p-4">
      <nav aria-label="Jejak halaman" className="text-sm mb-3"><Link to="/" className="text-marun">Beranda</Link> › Keranjang Belanja</nav>
      <h1 className="text-3xl">Keranjang Belanja</h1>
      <p className="mb-5">Periksa kembali buku pilihan Anda sebelum melanjutkan pembayaran ({items.length} buku).</p>
      {items.length === 0 ? (
        <div className="card p-8 text-center"><p className="mb-4">Keranjang masih kosong.</p><Link to="/" className="btn inline-block">Pilih buku</Link></div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
          <div className="card divide-y divide-emas/30">
            {items.map((b) => (
              <div key={b.id} className="p-4 flex flex-wrap items-center gap-4">
                <Cover title={b.title} src={b.cover_url} w="w-16" />
                <div className="flex-1 min-w-40"><p className="font-semibold">{b.title}</p><p className="text-sm">{b.category} · {b.author}</p><p className="text-sm text-marun">{rupiah(b.price)}</p></div>
                <div className="flex items-center border border-emas/60 rounded-lg" role="group" aria-label={`Jumlah ${b.title}`}>
                  <button aria-label="Kurangi" onClick={() => change(b.id, -1)} className="w-11 h-11">−</button>
                  <span className="w-8 text-center">{cart[b.id]}</span>
                  <button aria-label="Tambah" onClick={() => change(b.id, 1)} disabled={cart[b.id] >= b.stock} className="w-11 h-11 disabled:opacity-40">+</button>
                </div>
                <div className="text-right"><p className="font-bold text-marun">{rupiah(b.price * cart[b.id])}</p>
                  <button onClick={() => change(b.id, -cart[b.id])} className="text-sm underline py-2">Hapus</button></div>
              </div>))}
          </div>
          <aside className="card p-5 flex flex-col gap-2">
            <h2 className="text-xl mb-2">Ringkasan Belanja</h2>
            <div className="flex justify-between"><span>Subtotal</span><span>{rupiah(subtotal)}</span></div>
            <div className="flex justify-between"><span>Ongkir (contoh)</span><span>{rupiah(15000)}</span></div>
            <div className="flex justify-between font-bold text-lg border-t pt-2 mt-1"><span>Total</span><span className="text-marun">{rupiah(subtotal + 15000)}</span></div>
            <Link to="/checkout" className="btn text-center mt-3">Lanjut ke Pembayaran →</Link>
            <Link to="/" className="text-center text-marun underline py-2">← Lanjut belanja buku lain</Link>
          </aside>
        </div>
      )}
    </section>
  )
}
