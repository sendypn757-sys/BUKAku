import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from './api'
import { books, rupiah } from './data'
import Cover from './Cover'
import { StarIcon, Stars } from './Icons'

export default function Detail({ add, user }) {
  const id = Number(useParams().id)
  const book = books.find((b) => b.id === id)
  const go = useNavigate()
  const [qty, setQty] = useState(1)
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')
  const load = () => api(`/books/${id}/reviews`).then(setReviews).catch(() => {})
  useEffect(() => { load() }, [id])
  if (!book) return <p className="p-4">Buku tidak ditemukan. <Link to="/" className="underline">Ke beranda</Link></p>
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null
  const out = book.stock === 0
  const submit = async (e) => {
    e.preventDefault(); setMsg('')
    try { await api(`/books/${id}/reviews`, { rating, comment }); setComment(''); setMsg('Ulasan tersimpan.'); load() }
    catch (err) { setMsg(err.message) }
  }
  return (
    <section className="max-w-6xl mx-auto p-4">
      <nav aria-label="Jejak halaman" className="text-sm mb-4"><Link to="/" className="text-marun">Beranda</Link> › <Link to="/kategori" className="text-marun">Kategori</Link> › {book.category} › {book.title}</nav>
      <div className="grid md:grid-cols-[240px_1fr] gap-8">
        <Cover title={book.title} src={book.cover_url?.replace('-M.', '-L.')} w="w-48" />
        <div className="flex flex-col gap-3">
          <span className="self-start bg-marun text-krem text-xs font-semibold rounded px-2 py-1 uppercase">{book.category}</span>
          <h1 className="text-3xl">{book.title}</h1>
          <p>Oleh {book.author}</p>
          <p className="flex items-center gap-1">{avg ? <><StarIcon className="text-emas" />{avg} ({reviews.length} ulasan)</> : 'Belum ada ulasan'}</p>
          <div className="card p-4">
            <p className="text-3xl font-bold text-marun">{rupiah(book.price)}</p>
            <p className="mt-1 text-sm">{out ? 'Stok habis' : `Stok tersedia (${book.stock} eksemplar)`}</p>
          </div>
          <p>Sinopsis buku akan diisi dari database.</p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-emas/60 rounded-lg bg-white" role="group" aria-label="Jumlah">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Kurangi" className="w-11 h-11">−</button>
              <span className="w-8 text-center">{qty}</span>
              <button onClick={() => setQty(Math.min(book.stock || 1, qty + 1))} aria-label="Tambah" className="w-11 h-11">+</button>
            </div>
            <button onClick={() => add(book.id, qty)} disabled={out} className="btn disabled:opacity-50">Tambah ke Keranjang</button>
            <button onClick={() => { add(book.id, qty); go('/keranjang') }} disabled={out} className="btn-emas disabled:opacity-50">Beli Sekarang</button>
          </div>
          <p className="text-sm">Buku dikirim dalam kondisi baru.</p>
          <dl className="card p-4 grid grid-cols-2 gap-2 text-sm max-w-md"><dt className="font-semibold">Penulis</dt><dd>{book.author}</dd><dt className="font-semibold">Kategori</dt><dd>{book.category}</dd></dl>
        </div>
      </div>
      <h2 className="text-xl mt-10 mb-3">Ulasan</h2>
      {!reviews.length && <p className="mb-3">Belum ada ulasan.</p>}
      {reviews.map((r, i) => <article key={i} className="card p-3 mb-2"><p className="font-semibold">{r.name} · <Stars value={r.rating} /></p><p>{r.comment}</p></article>)}
      {user ? (
        <form onSubmit={submit} className="card p-4 flex flex-col gap-2 mt-3 max-w-lg">
          <label htmlFor="rt" className="font-semibold">Tulis ulasan</label>
          <select id="rt" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field w-32">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
          <textarea aria-label="Komentar" placeholder="Ceritakan pengalaman membaca bukunya" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} className="field" />
          {msg && <p role="alert">{msg}</p>}
          <button className="btn self-start">Kirim ulasan</button>
        </form>
      ) : <p><Link to="/masuk" className="underline text-marun">Masuk</Link> untuk menulis ulasan.</p>}
    </section>
  )
}
