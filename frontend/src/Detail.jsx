import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from './api'
import { books, rupiah } from './data'
import Cover from './Cover'

export default function Detail({ add, user }) {
  const id = Number(useParams().id)
  const book = books.find((b) => b.id === id)
  const go = useNavigate()
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')
  const load = () => api(`/books/${id}/reviews`).then(setReviews).catch(() => {})
  useEffect(() => { load() }, [id])
  if (!book) return <p className="p-4">Buku tidak ditemukan. <Link to="/" className="underline">Ke beranda</Link></p>
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null
  const submit = async (e) => {
    e.preventDefault(); setMsg('')
    try { await api(`/books/${id}/reviews`, { rating, comment }); setComment(''); setMsg('Ulasan tersimpan.'); load() }
    catch (err) { setMsg(err.message) }
  }
  return (
    <section className="max-w-3xl mx-auto p-4">
      <div className="grid md:grid-cols-[180px_1fr] gap-5">
        <Cover title={book.title} />
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl">{book.title}</h1>
          <p>Oleh {book.author}, kategori {book.category}</p>
          <p>{avg ? `★ ${avg} (${reviews.length} ulasan)` : 'Belum ada ulasan'}</p>
          <p className="text-2xl font-bold text-marun">{rupiah(book.price)}</p>
          <p>Stok: {book.stock > 0 ? book.stock : 'habis'}</p>
          <button onClick={() => add(book.id)} disabled={book.stock === 0} className="bg-marun text-krem rounded-lg py-3 disabled:opacity-50">Tambah ke keranjang</button>
          <button onClick={() => { add(book.id); go('/keranjang') }} disabled={book.stock === 0} className="bg-emas rounded-lg py-3 disabled:opacity-50">Beli sekarang</button>
        </div>
      </div>
      <h2 className="text-xl mt-8 mb-2">Ulasan</h2>
      {reviews.map((r, i) => (
        <article key={i} className="bg-white rounded-xl p-3 mb-2"><p className="font-semibold">{r.name} · {'★'.repeat(r.rating)}</p><p>{r.comment}</p></article>
      ))}
      {user ? (
        <form onSubmit={submit} className="flex flex-col gap-2 mt-3">
          <label htmlFor="rt">Rating</label>
          <select id="rt" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field w-32">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
          <textarea aria-label="Komentar" placeholder="Tulis ulasanmu" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} className="field" />
          {msg && <p role="alert">{msg}</p>}
          <button className="btn">Kirim ulasan</button>
        </form>
      ) : <p><Link to="/masuk" className="underline">Masuk</Link> untuk menulis ulasan.</p>}
    </section>
  )
}
