import { useState } from 'react'
import { Link } from 'react-router-dom'
import { books, rupiah } from './data'
import Cover from './Cover'

const categories = ['Semua', 'Novel', 'Teknologi', 'Kuliner', 'Anak']

export default function Home({ add }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [rating, setRating] = useState(0)
  const shown = books.filter((b) =>
    (category === 'Semua' || b.category === category) &&
    b.title.toLowerCase().includes(query.toLowerCase()) &&
    (min === '' || b.price >= Number(min)) && (max === '' || b.price <= Number(max)) &&
    (b.rating || 0) >= rating)

  return (
    <>
      <section className="bg-marun text-krem px-4 py-10 md:px-12">
        <h1 className="text-3xl md:text-4xl">Jendela Dunia dalam Setiap Halaman</h1>
        <p className="mt-2">Temukan buku untuk menemani waktu bacamu.</p>
        <a href="#koleksi" className="inline-block mt-4 bg-emas text-cokelat rounded-lg px-4 py-3">Jelajahi koleksi</a>
      </section>
      <section id="koleksi" className="max-w-6xl mx-auto p-4">
        <input aria-label="Cari judul buku" placeholder="Cari judul buku" value={query}
          onChange={(e) => setQuery(e.target.value)} className="w-full bg-white border rounded-lg p-3" />
        <div className="flex flex-wrap gap-2 my-4">
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} aria-pressed={c === category}
              className={`rounded-full border border-marun px-4 py-2 ${c === category ? 'bg-marun text-krem' : ''}`}>{c}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <input aria-label="Harga minimum" type="number" min="0" placeholder="Harga min" value={min} onChange={(e) => setMin(e.target.value)} className="field w-32" />
          <input aria-label="Harga maksimum" type="number" min="0" placeholder="Harga maks" value={max} onChange={(e) => setMax(e.target.value)} className="field w-32" />
          <select aria-label="Rating minimum" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field">
            <option value={0}>Semua rating</option><option value={3}>★ 3 ke atas</option><option value={4}>★ 4 ke atas</option><option value={4.5}>★ 4,5 ke atas</option>
          </select>
        </div>
        <h2 className="text-xl mb-3">Buku unggulan</h2>
        {shown.length === 0 && <p>Buku tidak ditemukan. Coba kata kunci atau filter lain.</p>}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {shown.map((b) => (
            <article key={b.id} className="bg-white border border-emas/50 rounded-xl p-3 flex flex-col gap-1">
              <Link to={`/buku/${b.id}`} aria-label={b.title}><Cover title={b.title} small /></Link>
              <h3 className="font-semibold mt-1"><Link to={`/buku/${b.id}`} className="underline">{b.title}</Link></h3>
              <p className="text-sm">{b.author}</p>
              <p className="text-sm">{b.reviews ? `★ ${b.rating} (${b.reviews})` : 'Belum ada ulasan'}</p>
              <p className="font-bold text-marun mt-auto">{rupiah(b.price)}</p>
              <button onClick={() => add(b.id)} disabled={b.stock === 0} className="bg-marun text-krem rounded-lg py-3 disabled:opacity-50">
                {b.stock === 0 ? 'Stok habis' : '+ Keranjang'}</button>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
