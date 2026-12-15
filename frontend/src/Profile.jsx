import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

export default function Profile({ user, logout, update }) {
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' })
  const [msg, setMsg] = useState('')
  const [pwMsg, setPwMsg] = useState('')
  useEffect(() => { if (user) api('/me').then((m) => setForm({ name: m.name, phone: m.phone || '', address: m.address || '' })).catch((e) => setMsg(e.message)) }, [])
  if (!user) return <p className="p-4 max-w-6xl mx-auto">Kamu belum masuk. <Link to="/masuk" className="underline">Masuk</Link></p>
  const save = async (e) => {
    e.preventDefault(); setMsg('')
    try { const r = await api('/me', form, 'PUT'); update({ name: r.name }); setMsg('Profil tersimpan.') } catch (err) { setMsg(err.message) }
  }
  const changePw = async (e) => {
    e.preventDefault(); setPwMsg('')
    try { await api('/me/password', pw, 'PUT'); setPw({ oldPassword: '', newPassword: '' }); setPwMsg('Kata sandi diganti.') } catch (err) { setPwMsg(err.message) }
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  return (
    <section className="max-w-6xl mx-auto p-4">
      <nav aria-label="Jejak halaman" className="text-sm mb-3"><Link to="/" className="text-marun">Beranda</Link> › Akun Saya › Profil</nav>
      <h1 className="text-3xl">Profil Pengguna</h1>
      <p className="mb-5">Kelola informasi akun, alamat pengiriman, dan keamanan profil Anda.</p>
      <div className="grid md:grid-cols-[280px_1fr] gap-5 items-start">
        <aside className="card p-5 flex flex-col items-center gap-2">
          <span aria-hidden="true" className="w-20 h-20 rounded-full bg-marun text-emas text-2xl font-bold grid place-items-center">{user.name.slice(0, 2).toUpperCase()}</span>
          <p className="font-semibold">{user.name}</p><p className="text-sm">{user.email}</p>
          <nav className="w-full mt-3 flex flex-col border-t pt-2">
            <span className="px-3 py-3 border-l-4 border-marun bg-krem font-medium">Profil Saya</span>
            <Link to="/pesanan" className="px-3 py-3">Riwayat Pesanan</Link>
            {user.role === 'admin' && <Link to="/admin" className="px-3 py-3">Panel Admin</Link>}
            <button onClick={logout} className="px-3 py-3 text-left text-marun font-medium">Keluar</button>
          </nav>
        </aside>
        <div className="flex flex-col gap-5">
          <form onSubmit={save} className="card p-5 flex flex-col gap-3">
            <h2 className="text-xl">Informasi Pribadi</h2>
            <label>Nama Lengkap<input required value={form.name} onChange={set('name')} className="field w-full" /></label>
            <label>Nomor Telepon<input value={form.phone} onChange={set('phone')} className="field w-full" /></label>
            <label>Alamat Pengiriman Utama<textarea value={form.address} onChange={set('address')} className="field w-full min-h-24" /></label>
            {msg && <p role="alert">{msg}</p>}
            <button className="btn self-end">Simpan Perubahan</button>
          </form>
          <form onSubmit={changePw} className="card p-5 flex flex-col gap-3">
            <h2 className="text-xl">Ganti Kata Sandi</h2>
            <input required type="password" aria-label="Kata sandi lama" placeholder="Kata sandi lama" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} className="field" />
            <input required type="password" aria-label="Kata sandi baru" placeholder="Kata sandi baru (min. 8)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="field" />
            {pwMsg && <p role="alert">{pwMsg}</p>}
            <button className="btn self-end">Ganti Kata Sandi</button>
          </form>
        </div>
      </div>
    </section>
  )
}
