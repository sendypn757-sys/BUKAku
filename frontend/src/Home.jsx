import { useState } from 'react'
import { Link } from 'react-router-dom'
import { books, rupiah } from './data'

const categories = ['Semua', 'Novel', 'Teknologi', 'Kuliner', 'Anak']

export default function Home({ add }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const shown = books.filter((b) =>
    (category === 'Semua' || b.category === category) &&
    b.title.toLowerCase().includes(query.toLowerCase()))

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
        <h2 className="text-xl mb-3">Buku unggulan</h2>
        {shown.length === 0 && <p>Buku tidak ditemukan. Coba kata kunci lain.</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {shown.map((b) => (
            <article key={b.id} className="bg-white border border-emas/50 rounded-xl p-3 flex flex-col gap-1">
              <div className="aspect-[2/3] rounded bg-tua text-krem grid place-items-center text-center p-2">{b.title}</div>
              <h3 className="font-semibold"><Link to={`/buku/${b.id}`} className="underline">{b.title}</Link></h3>
              <p className="text-sm">{b.author}</p>
              <p className="font-bold text-marun mt-auto">{rupiah(b.price)}</p>
              <button onClick={() => add(b.id)} className="bg-marun text-krem rounded-lg py-3">+ Keranjang</button>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
