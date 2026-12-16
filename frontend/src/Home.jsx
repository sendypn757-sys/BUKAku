import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { books, rupiah } from './data'
import Cover from './Cover'

const categories = ['Semua', 'Novel', 'Teknologi', 'Kuliner', 'Anak']

export default function Home({ add, catalog }) {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [category, setCategory] = useState('Semua')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [rating, setRating] = useState(0)
  useEffect(() => { setQuery(params.get('q') || '') }, [params])
  const shown = books.filter((b) => {
    const text = `${b.title} ${b.author} ${b.category}`.toLowerCase()
    return (category === 'Semua' || b.category === category) && text.includes(query.toLowerCase()) &&
      (min === '' || b.price >= Number(min)) && (max === '' || b.price <= Number(max)) && (b.rating || 0) >= rating
  })
  const pick = (c) => { setCategory(c); document.getElementById('koleksi')?.scrollIntoView({ behavior: 'smooth' }) }

  return (
    <>
      <section className="bg-gradient-to-r from-marun to-tua text-krem">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 grid md:grid-cols-[1.3fr_1fr] gap-6 items-center">
          <div>
            <h1 className="text-3xl md:text-4xl leading-tight">{catalog ? <>Jelajahi <span className="text-emas">Kategori Buku</span></> : <>Jendela Dunia dalam <span className="text-emas">Setiap Halaman</span></>}</h1>
            <p className="mt-3 max-w-md">Temukan koleksi buku pilihan untuk menemani waktu bacamu.</p>
            {!catalog && <a href="#koleksi" className="btn-emas inline-block mt-5">Jelajahi Koleksi →</a>}
          </div>
          <div aria-hidden="true" className="hidden md:flex items-end justify-center gap-2 h-40">
            {[['h-28', 'bg-emas'], ['h-36', 'bg-krem'], ['h-24', 'bg-marun border border-emas'], ['h-40', 'bg-emas'], ['h-32', 'bg-krem']].map(([h, c], i) => (
              <span key={i} className={`${h} ${c} w-10 rounded-t-md ${i % 2 ? '-rotate-3' : 'rotate-2'}`} />))}
          </div>
        </div>
      </section>
      <div className="max-w-6xl mx-auto p-4">
        <h2 className="text-xl mt-4 mb-3">Kategori Pilihan</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.slice(1).map((c) => (
            <button key={c} onClick={() => pick(c)} className="card relative overflow-hidden text-left p-4 hover:border-marun">
              <span aria-hidden="true" className="absolute -top-6 -right-6 w-16 h-16 rounded-full bg-emas/40" />
              <span className="block font-semibold text-lg">{c}</span>
              <span className="text-sm">{books.filter((b) => b.category === c).length} judul</span>
            </button>))}
        </div>
        <div id="koleksi" className="scroll-mt-4 mt-8">
          <h2 className="text-xl mb-3">Buku Unggulan</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} aria-pressed={c === category}
                className={`rounded-full border border-marun px-4 py-2 ${c === category ? 'bg-marun text-krem' : 'bg-white'}`}>{c}</button>))}
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            <input aria-label="Cari judul" placeholder="Cari judul" value={query} onChange={(e) => setQuery(e.target.value)} className="field flex-1 min-w-40" />
            <input aria-label="Harga minimum" type="number" min="0" placeholder="Harga min" value={min} onChange={(e) => setMin(e.target.value)} className="field w-32" />
            <input aria-label="Harga maksimum" type="number" min="0" placeholder="Harga maks" value={max} onChange={(e) => setMax(e.target.value)} className="field w-32" />
            <select aria-label="Rating minimum" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field">
              <option value={0}>Semua rating</option><option value={3}>★ 3 ke atas</option><option value={4}>★ 4 ke atas</option><option value={4.5}>★ 4,5 ke atas</option>
            </select>
          </div>
          {shown.length === 0 && <p className="card p-6">Buku tidak ditemukan. Coba kata kunci atau filter lain.</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {shown.map((b) => (
              <article key={b.id} className="card p-3 flex gap-3">
                <Link to={`/buku/${b.id}`} aria-label={b.title}><Cover title={b.title} w="w-24" /></Link>
                <div className="flex flex-col flex-1 min-w-0">
                  <h3 className="font-semibold"><Link to={`/buku/${b.id}`} className="hover:underline">{b.title}</Link></h3>
                  <p className="text-sm">Oleh {b.author}</p>
                  <p className="text-sm text-marun">{b.reviews ? `★ ${b.rating} (${b.reviews} ulasan)` : 'Belum ada ulasan'}</p>
                  <div className="flex items-end justify-between gap-2 mt-auto pt-2">
                    <p className="font-bold text-marun">{rupiah(b.price)}</p>
                    <button onClick={() => add(b.id, 1)} disabled={b.stock === 0} className="btn text-sm disabled:opacity-50">{b.stock === 0 ? 'Habis' : '+ Keranjang'}</button>
                  </div>
                </div>
              </article>))}
          </div>
        </div>
      </div>
    </>
  )
}
