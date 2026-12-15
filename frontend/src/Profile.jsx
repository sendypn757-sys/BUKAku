import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

export default function Profile({ user, logout, update }) {
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' })
  const [msg, setMsg] = useState('')
  const [pwMsg, setPwMsg] = useState('')
  useEffect(() => { if (user) api('/me').then((m) => setForm({ name: m.name, phone: m.phone || '', address: m.address || '' })).catch((e) => setMsg(e.message)) }, [])
  if (!user) return <p className="p-4">Kamu belum masuk. <Link to="/masuk" className="underline">Masuk</Link></p>
  const save = async (e) => {
    e.preventDefault(); setMsg('')
    try { const r = await api('/me', form, 'PUT'); update({ name: r.name }); setMsg('Profil tersimpan.') } catch (err) { setMsg(err.message) }
  }
  const changePw = async (e) => {
    e.preventDefault(); setPwMsg('')
    try { await api('/me/password', pw, 'PUT'); setPw({ oldPassword: '', newPassword: '' }); setPwMsg('Kata sandi diganti.') } catch (err) { setPwMsg(err.message) }
  }
  return (
    <section className="max-w-md mx-auto p-4 flex flex-col gap-3">
      <h1 className="text-2xl">Profil</h1>
      <p>{user.email}</p>
      <form onSubmit={save} className="flex flex-col gap-2">
        <input required aria-label="Nama" placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
        <input aria-label="Telepon" placeholder="Nomor telepon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field" />
        <textarea aria-label="Alamat" placeholder="Alamat pengiriman" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="field" />
        {msg && <p role="alert">{msg}</p>}
        <button className="btn">Simpan profil</button>
      </form>
      <h2 className="text-xl mt-4">Ganti kata sandi</h2>
      <form onSubmit={changePw} className="flex flex-col gap-2">
        <input required type="password" aria-label="Kata sandi lama" placeholder="Kata sandi lama" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} className="field" />
        <input required type="password" aria-label="Kata sandi baru" placeholder="Kata sandi baru (min. 8)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="field" />
        {pwMsg && <p role="alert">{pwMsg}</p>}
        <button className="btn">Ganti kata sandi</button>
      </form>
      <Link to="/pesanan" className="underline">Riwayat pesanan</Link>
      <button onClick={logout} className="border border-marun rounded-lg py-3">Keluar</button>
    </section>
  )
}
