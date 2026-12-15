import { Link, useNavigate, useParams } from 'react-router-dom'
import { books, rupiah } from './data'

export default function Detail({ add }) {
  const book = books.find((b) => b.id === Number(useParams().id))
  const go = useNavigate()
  if (!book) return <p className="p-4">Buku tidak ditemukan. <Link to="/" className="underline">Ke beranda</Link></p>
  return (
    <section className="max-w-3xl mx-auto p-4 grid md:grid-cols-[220px_1fr] gap-5">
      <div className="aspect-[2/3] w-52 mx-auto rounded-lg bg-tua text-krem grid place-items-center text-center p-3">{book.title}</div>
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl">{book.title}</h1>
        <p>Oleh {book.author}, kategori {book.category}</p>
        <p className="text-2xl font-bold text-marun">{rupiah(book.price)}</p>
        <p>Sinopsis contoh. Nanti diisi dari database.</p>
        <button onClick={() => add(book.id)} className="bg-marun text-krem rounded-lg py-3">Tambah ke keranjang</button>
        <button onClick={() => { add(book.id); go('/keranjang') }} className="bg-emas rounded-lg py-3">Beli sekarang</button>
      </div>
    </section>
  )
}
