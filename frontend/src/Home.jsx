import { Link, useSearchParams } from 'react-router-dom'
import { books, catColor } from './data'
import BookCard from './BookCard'
import Reveal from './Reveal'

export const DESC = { Novel: 'Fiksi, romance, misteri', Teknologi: 'Pemrograman, desain, IT', Kuliner: 'Resep dan masakan Nusantara', Anak: 'Dongeng dan cerita bergambar', 'Pengembangan Diri': 'Kebiasaan, fokus, keuangan', Sejarah: 'Sejarah dan pengetahuan umum', Bisnis: 'Bisnis, investasi, kepemimpinan', Sains: 'Alam semesta, tubuh, ilmu pengetahuan' }

// Banner dengan teks yang sudah ada di gambar; teks untuk pembaca layar ada di judul tersembunyi
export function Banner({ src, ratio, title, text }) {
  return (
    <div className={`bg-tua overflow-hidden h-44 sm:h-auto ${ratio}`}>
      <h1 className="sr-only">{title}</h1>
      <p className="sr-only">{text}</p>
      <img src={src} alt="" className="w-full h-full object-cover banner-zoom" fetchpriority="high" />
    </div>
  )
}

export default function Home({ add }) {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim().toLowerCase()
  const cats = [...new Set(books.map((b) => b.category))]
  const found = books.filter((b) => `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(q))
  const featured = [...books].sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0)).slice(0, 6)
  const newest = [...books].sort((a, b) => b.id - a.id).slice(0, 4)

  if (q) return (
    <section className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl mb-1">Hasil pencarian: “{params.get('q')}”</h1>
      <p className="mb-4">{found.length} buku ditemukan. <Link to="/" className="underline text-marun">Hapus pencarian</Link></p>
      {!found.length && <p className="card p-6">Buku tidak ditemukan. Coba kata kunci lain atau lihat <Link to="/kategori" className="underline text-marun">semua kategori</Link>.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{found.slice(0, 40).map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
      {found.length > 40 && <p className="mt-3">Menampilkan 40 dari {found.length} buku. Persempit kata kunci, atau buka <Link to="/kategori" className="underline text-marun">Kategori</Link>.</p>}
    </section>
  )

  return (
    <>
      <Banner src="/img/banner-beranda.webp" ratio="sm:aspect-[3/1]" title="Jendela Dunia dalam Setiap Halaman" text="Temukan koleksi buku pilihan untuk menemani waktu bacamu." />
      <div className="flex justify-center -mt-6 relative z-10">
        <Link to="/kategori" className="btn-emas shadow-lg">Jelajahi Koleksi →</Link>
      </div>
      <div className="max-w-6xl mx-auto p-4">
        <Reveal>
          <h2 className="text-xl mt-6 mb-3">Kategori</h2>
          <div className="stagger grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cats.map((c) => (
              <Link key={c} to={`/kategori?k=${encodeURIComponent(c)}`} style={{ borderTopColor: catColor(c) }} className="card border-t-4 p-3 transition duration-200 hover:-translate-y-1 hover:shadow-md">
                <span className="block font-semibold">{c}</span>
                <span className="text-sm">{books.filter((b) => b.category === c).length} judul</span>
              </Link>))}
          </div>
        </Reveal>
        <Reveal>
          <div className="flex items-end justify-between mt-8 mb-3"><h2 className="text-xl">Buku dengan rating tertinggi</h2><Link to="/kategori" className="text-marun underline">Lihat semua</Link></div>
          <div className="stagger flex gap-3 overflow-x-auto pb-3">
            {featured.map((b) => <div key={b.id} className="w-44 shrink-0"><BookCard book={b} add={add} /></div>)}
          </div>
        </Reveal>
        <Reveal>
          <h2 className="text-xl mt-6 mb-3">Baru ditambahkan</h2>
          <div className="stagger grid grid-cols-2 md:grid-cols-4 gap-3">{newest.map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
        </Reveal>
      </div>
    </>
  )
}
