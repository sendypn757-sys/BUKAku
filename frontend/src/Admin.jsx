import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { rupiah } from './data'

const TABS = ['Dashboard', 'Buku', 'Pesanan', 'Pengguna']
const STATUSES = ['Menunggu pembayaran', 'Dibayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dibatalkan']

export default function Admin({ user, logout }) {
  const [tab, setTab] = useState('Dashboard')
  if (user?.role !== 'admin') return (
    <div className="min-h-screen grid place-items-center p-6 bg-gray-50">
      <div className="card p-6 max-w-sm text-center flex flex-col gap-3">
        <h1 className="text-2xl">Khusus admin</h1>
        <p>Masuk dengan akun admin untuk membuka halaman ini.</p>
        <Link to="/masuk" className="btn">Masuk</Link>
        <Link to="/" className="text-marun underline py-2">Ke toko</Link>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen md:flex bg-gray-50">
      <aside className="md:w-56 md:shrink-0 bg-tua text-krem flex flex-col md:min-h-screen">
        <div className="p-4 flex items-center gap-2 border-b border-krem/20">
          <img src="/logo.png" alt="" className="h-8 w-auto" />
          <span className="font-bold serif">BUKAku</span>
          <span className="text-xs bg-krem text-tua rounded px-2 py-0.5">Admin</span>
        </div>
        <nav aria-label="Menu admin" className="flex md:flex-col overflow-x-auto p-2 gap-1">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} aria-current={t === tab ? 'page' : undefined}
              className={`text-left rounded-lg px-3 py-3 whitespace-nowrap ${t === tab ? 'bg-krem text-tua font-semibold' : 'hover:bg-krem/10'}`}>{t}</button>
          ))}
        </nav>
        <div className="md:mt-auto p-2 flex md:flex-col gap-1 border-t border-krem/20 text-sm">
          <p className="hidden md:block px-3 py-2 truncate">{user.name}</p>
          <Link to="/" className="rounded-lg px-3 py-3 hover:bg-krem/10">Lihat toko</Link>
          <button onClick={logout} className="text-left rounded-lg px-3 py-3 hover:bg-krem/10">Keluar</button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-6 overflow-x-auto">
        {tab === 'Dashboard' && <Dashboard />}
        {tab === 'Buku' && <Books />}
        {tab === 'Pesanan' && <Orders />}
        {tab === 'Pengguna' && <Users />}
      </main>
    </div>
  )
}

function useLoad(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = () => api(path).then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  return [data, error, load, setError]
}

function Dashboard() {
  const [s, error] = useLoad('/admin/stats')
  if (error) return <p role="alert" className="text-red-700">{error}</p>
  if (!s) return <p>Memuat...</p>
  const cards = [['Total penjualan', rupiah(s.sales)], ['Pesanan baru (sudah dibayar)', s.newOrders], ['Jumlah pembeli', s.users]]
  return (
    <>
      <h1 className="text-2xl mb-4">Dashboard</h1>
      <div className="grid sm:grid-cols-3 gap-3">
        {cards.map(([label, v]) => <div key={label} className="bg-white rounded-xl p-4"><p>{label}</p><p className="text-2xl font-bold text-marun">{v}</p></div>)}
      </div>
      <h2 className="text-xl mt-6 mb-2">Stok menipis (kurang dari 5)</h2>
      {s.lowStock.length === 0 ? <p>Semua stok aman.</p> : <ul>{s.lowStock.map((b) => <li key={b.id}>{b.title}: sisa {b.stock}</li>)}</ul>}
    </>
  )
}

const empty = { title: '', author: '', category: '', price: '', stock: '', cover_url: '' }
function Books() {
  const [books, error, load, setError] = useLoad('/books')
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault(); setError('')
    const body = { ...form, price: Number(form.price), stock: Number(form.stock) }
    try {
      editing ? await api('/admin/books/' + editing, body, 'PUT') : await api('/admin/books', body)
      setForm(empty); setEditing(null); load()
    } catch (err) { setError(err.message) }
  }
  const remove = async (b) => {
    if (!window.confirm(`Hapus "${b.title}"?`)) return
    try { await api('/admin/books/' + b.id, {}, 'DELETE'); load() } catch (err) { setError(err.message) }
  }
  return (
    <>
      <h1 className="text-2xl mb-4">Kelola buku</h1>
      {error && <p role="alert" className="text-red-700 mb-2">{error}</p>}
      <form onSubmit={save} className="grid sm:grid-cols-3 gap-2 mb-4">
        <input required placeholder="Judul" value={form.title} onChange={set('title')} className="field" />
        <input required placeholder="Penulis" value={form.author} onChange={set('author')} className="field" />
        <input required placeholder="Kategori" value={form.category} onChange={set('category')} className="field" />
        <input required type="number" min="0" placeholder="Harga" value={form.price} onChange={set('price')} className="field" />
        <input required type="number" min="0" placeholder="Stok" value={form.stock} onChange={set('stock')} className="field" />
        <input type="url" placeholder="URL sampul (https://..., opsional)" value={form.cover_url} onChange={set('cover_url')} className="field sm:col-span-2" />
        <button className="btn">{editing ? 'Simpan perubahan' : 'Tambah buku'}</button>
      </form>
      <table className="w-full text-left bg-white rounded-xl">
        <thead><tr><th className="p-2">Judul</th><th>Kategori</th><th>Harga</th><th>Stok</th><th></th></tr></thead>
        <tbody>{(books || []).map((b) => (
          <tr key={b.id} className="border-t">
            <td className="p-2">{b.title}</td><td>{b.category}</td><td>{rupiah(b.price)}</td><td>{b.stock}</td>
            <td className="whitespace-nowrap">
              <button className="underline p-2" onClick={() => { setEditing(b.id); setForm({ title: b.title, author: b.author, category: b.category, price: b.price, stock: b.stock, cover_url: b.cover_url || '' }) }}>Ubah</button>
              <button className="underline p-2 text-red-700" onClick={() => remove(b)}>Hapus</button>
            </td>
          </tr>))}</tbody>
      </table>
    </>
  )
}

function Orders() {
  const [orders, error, load, setError] = useLoad('/admin/orders')
  const [edit, setEdit] = useState({})
  const save = async (o) => {
    const e = edit[o.id] || {}
    try { await api('/admin/orders/' + o.id, { status: e.status || o.status, resi: e.resi ?? o.resi ?? '' }, 'PUT'); setEdit({ ...edit, [o.id]: undefined }); load() }
    catch (err) { setError(err.message) }
  }
  const change = (o, k, v) => setEdit({ ...edit, [o.id]: { ...edit[o.id], [k]: v } })
  return (
    <>
      <h1 className="text-2xl mb-4">Kelola pesanan</h1>
      {error && <p role="alert" className="text-red-700 mb-2">{error}</p>}
      {orders && !orders.length && <p>Belum ada pesanan.</p>}
      <div className="flex flex-col gap-3">{(orders || []).map((o) => (
        <article key={o.id} className="bg-white rounded-xl p-4 grid sm:grid-cols-[1fr_auto] gap-3">
          <div><p className="font-semibold">{o.no} · {rupiah(o.total)}</p><p>{o.recipient} ({o.email})</p></div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Status" value={edit[o.id]?.status ?? o.status} onChange={(e) => change(o, 'status', e.target.value)} className="field">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input aria-label="Nomor resi" placeholder="Nomor resi" value={edit[o.id]?.resi ?? o.resi ?? ''} onChange={(e) => change(o, 'resi', e.target.value)} className="field" />
            <button onClick={() => save(o)} className="btn">Simpan</button>
          </div>
        </article>))}</div>
    </>
  )
}

function Users() {
  const [users, error] = useLoad('/admin/users')
  return (
    <>
      <h1 className="text-2xl mb-4">Pengguna</h1>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <table className="w-full text-left bg-white rounded-xl">
        <thead><tr><th className="p-2">Nama</th><th>Email</th><th>Peran</th></tr></thead>
        <tbody>{(users || []).map((u) => <tr key={u.id} className="border-t"><td className="p-2">{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>)}</tbody>
      </table>
    </>
  )
}
