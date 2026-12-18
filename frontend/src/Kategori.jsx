import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { books, catColor } from './data'
import BookCard from './BookCard'
import { Banner, DESC } from './Home'

const SORTS = { populer: 'Terpopuler', murah: 'Harga terendah', mahal: 'Harga tertinggi', baru: 'Terbaru' }

export default function Kategori({ add }) {
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('populer')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [rating, setRating] = useState(0)
  const [limit, setLimit] = useState(30)
  const cats = [...new Set(books.map((b) => b.category))]
  const cat = cats.includes(params.get('k')) ? params.get('k') : 'Semua'
  useEffect(() => { setLimit(30) }, [cat, sort, min, max, rating])
  const choose = (c) => setParams(c === 'Semua' ? {} : { k: c })
  const list = books
    .filter((b) => (cat === 'Semua' || b.category === cat) && (min === '' || b.price >= Number(min)) &&
      (max === '' || b.price <= Number(max)) && (b.rating || 0) >= rating)
    .sort((a, b) => ({
      populer: (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0),
      murah: a.price - b.price, mahal: b.price - a.price, baru: b.id - a.id })[sort])

  return (
    <>
      <Banner src="/img/banner-kategori.webp" ratio="sm:aspect-[4/1]" title="Jelajahi Kategori Buku" text="Temukan banyak buku terbaik untuk menemani perjalanan membacamu." />
      <div className="bg-white border-b border-cokelat/15">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">
            {cat === 'Semua' ? 'Semua kategori' : <>Kategori: {cat} <button onClick={() => choose('Semua')} className="underline text-marun ml-2 py-2">Tampilkan semua</button></>}
          </p>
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
            <button key={c} onClick={() => choose(c === cat ? 'Semua' : c)} aria-pressed={c === cat} style={{ borderTopColor: catColor(c) }} className={`card border-t-4 text-left p-4 transition duration-200 hover:-translate-y-1 hover:shadow-md ${c === cat ? 'ring-2 ring-marun' : ''}`}>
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
        <div className="stagger grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">{list.slice(0, limit).map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
        {list.length > limit && (
          <div className="text-center mt-5">
            <button onClick={() => setLimit(limit + 30)} className="btn px-6">Tampilkan lebih banyak ({list.length - limit} lagi)</button>
          </div>
        )}
      </div>
    </>
  )
}
