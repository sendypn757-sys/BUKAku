import { Link } from 'react-router-dom'
import { rupiah } from './data'
import Cover from './Cover'
import { StarIcon } from './Icons'

// Kartu buku vertikal: dipakai di Beranda dan Kategori
export default function BookCard({ book: b, add }) {
  return (
    <article className="card p-3 flex flex-col gap-1 h-full transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/buku/${b.id}`} aria-label={b.title}><Cover title={b.title} src={b.cover_url} w="w-28" /></Link>
      <h3 className="font-semibold mt-2 leading-snug"><Link to={`/buku/${b.id}`} className="hover:underline">{b.title}</Link></h3>
      <p className="text-sm">{b.author}</p>
      <p className="text-sm flex items-center gap-1">{b.reviews ? <><StarIcon className="text-emas" />{b.rating} ({b.reviews})</> : 'Belum ada ulasan'}</p>
      <p className="font-bold text-marun mt-auto pt-1">{rupiah(b.price)}</p>
      <button onClick={() => add(b.id, 1)} disabled={b.stock === 0} className="btn text-sm disabled:opacity-50">{b.stock === 0 ? 'Stok habis' : '+ Keranjang'}</button>
    </article>
  )
}
