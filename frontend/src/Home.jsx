import { Link, useSearchParams } from 'react-router-dom'
import { books } from './data'
import BookCard from './BookCard'

export const DESC = { Novel: 'Fiksi, romance, misteri', Teknologi: 'Pemrograman, desain, IT', Kuliner: 'Resep dan masakan Nusantara', Anak: 'Dongeng dan cerita bergambar', 'Pengembangan Diri': 'Kebiasaan, fokus, keuangan', Sejarah: 'Sejarah Nusantara dan daerah' }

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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{found.map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
    </section>
  )

  return (
    <>
      <section className="bg-gradient-to-r from-marun to-tua text-krem">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 grid md:grid-cols-[1.3fr_1fr] gap-6 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl leading-tight">Jendela Dunia dalam <span className="text-emas">Setiap Halaman</span></h1>
            <p className="mt-3 max-w-md">Temukan koleksi buku pilihan untuk menemani waktu bacamu.</p>
            <Link to="/kategori" className="btn-emas inline-block mt-6">Jelajahi Koleksi →</Link>
          </div>
          <div aria-hidden="true" className="hidden md:flex items-end justify-center gap-2 h-44">
            {[['h-28', 'bg-emas'], ['h-36', 'bg-krem'], ['h-24', 'bg-marun border border-emas'], ['h-44', 'bg-emas'], ['h-32', 'bg-krem']].map(([h, c], i) => (
              <span key={i} className={`${h} ${c} w-10 rounded-t-md ${i % 2 ? '-rotate-3' : 'rotate-2'}`} />))}
          </div>
        </div>
      </section>
      <div className="bg-emas/20 border-b border-emas/40">
        <ul className="max-w-6xl mx-auto px-4 py-3 grid sm:grid-cols-3 gap-2 text-sm font-medium">
          <li>✓ Pembayaran aman lewat Midtrans</li><li>✓ Stok selalu diperbarui</li><li>✓ Ulasan dari pembeli asli</li>
        </ul>
      </div>
      <div className="max-w-6xl mx-auto p-4">
        <h2 className="text-xl mt-4 mb-3">Kategori Pilihan</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cats.map((c) => (
            <Link key={c} to={`/kategori?k=${encodeURIComponent(c)}`} className="card relative overflow-hidden p-4 hover:border-marun">
              <span aria-hidden="true" className="absolute -top-6 -right-6 w-16 h-16 rounded-full bg-emas/40" />
              <span className="block font-semibold text-lg">{c}</span>
              <span className="text-sm">{books.filter((b) => b.category === c).length} judul</span>
            </Link>))}
        </div>
        <div className="flex items-end justify-between mt-8 mb-3"><h2 className="text-xl">Buku Unggulan Pekan Ini</h2><Link to="/kategori" className="text-marun underline">Lihat semua</Link></div>
        <div className="flex gap-3 overflow-x-auto pb-3">
          {featured.map((b) => <div key={b.id} className="w-44 shrink-0"><BookCard book={b} add={add} /></div>)}
        </div>
        <h2 className="text-xl mt-6 mb-3">Baru Ditambahkan</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{newest.map((b) => <BookCard key={b.id} book={b} add={add} />)}</div>
      </div>
    </>
  )
}
