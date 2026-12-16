import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { books } from './data'
import BookCard from './BookCard'
import { DESC } from './Home'

const SORTS = { populer: 'Terpopuler', murah: 'Harga terendah', mahal: 'Harga tertinggi', baru: 'Terbaru' }

export default function Kategori({ add }) {
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('populer')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [rating, setRating] = useState(0)
  const cats = [...new Set(books.map((b) => b.category))]
  const cat = cats.includes(params.get('k')) ? params.get('k') : 'Semua'
  const choose = (c) => setParams(c === 'Semua' ? {} : { k: c })
  const list = books
    .filter((b) => (cat === 'Semua' || b.category === cat) && (min === '' || b.price >= Number(min)) &&
      (max === '' || b.price <= Number(max)) && (b.rating || 0) >= rating)
    .sort((a, b) => ({
      populer: (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0),
      murah: a.price - b.price, mahal: b.price - a.price, baru: b.id - a.id })[sort])

  return (
    <>
      <section className="bg-gradient-to-r from-marun to-tua text-krem relative overflow-hidden">
        <span aria-hidden="true" className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-emas/20" />
        <div className="max-w-6xl mx-auto px-4 py-10 relative">
          <h1 className="text-3xl md:text-4xl">Jelajahi <span className="text-emas">Kategori Buku</span></h1>
          <p className="mt-2">Temukan koleksi buku terbaik untuk menemani perjalanan membacamu.</p>
        </div>
      </section>
      <div className="bg-white border-b border-emas/40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
          {['Semua', ...cats].map((c) => (
            <button key={c} onClick={() => choose(c)} aria-pressed={c === cat}
              className={`rounded-full border border-marun px-4 py-2 ${c === cat ? 'bg-marun text-krem' : 'bg-white'}`}>{c}</button>))}
          <span className="ml-auto flex items-center gap-3 text-sm">
            <select aria-label="Urutkan" value={sort} onChange={(e) => setSort(e.target.value)} className="field">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>Urutkan: {v}</option>)}
            </select>
            <span>Menampilkan {list.length} buku</span>
          </span>
        </div>
      </div>
      <div className="max-w-6xl mx-auto p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-2">
          {cats.map((c) => (
            <button key={c} onClick={() => choose(c)} className={`card relative overflow-hidden text-left p-4 ${c === cat ? 'border-marun border-2' : ''}`}>
              <span aria-hidden="true" className="absolute -top-6 -right-6 w-16 h-16 rounded-full bg-emas/40" />
              <span className="block font-semibold text-lg">{c}</span>
              <span className="block text-sm">{books.filter((b) => b.category === c).length} judul</span>
              <span className="block text-sm">{DESC[c] || 'Koleksi pilihan'}</span>
            </button>))}
        </div>
        <details className="card mt-4 p-3">
          <summary className="cursor-pointer font-medium py-1">Filter harga dan rating</summary>
          <div className="flex flex-wrap gap-2 mt-3">
            <input aria-label="Harga minimum" type="number" min="0" placeholder="Harga min" value={min} onChange={(e) => setMin(e.target.value)} className="field w-32" />
            <input aria-label="Harga maksimum" type="number" min="0" placeholder="Harga maks" value={max} onChange={(e) => setMax(e.target.value)} className="field w-32" />
            <select aria-label="Rating minimum" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field">
              <option value={0}>Semua rating</option><option value={3}>★ 3 ke atas</option><option value={4}>★ 4 ke atas</option><option value={4.5}>★ 4,5 ke atas</option>
            </select>
          </div>
        </details>
        <h2 className="text-xl mt-6 mb-3">{cat === 'Semua' ? 'Semua Koleksi Buku' : `Koleksi Buku - ${cat}`}</h2>
        {!list.length && <p className="card p-6">Tidak ada buku yang cocok dengan filter ini.</p>}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">{list.map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
      </div>
    </>
  )
}
