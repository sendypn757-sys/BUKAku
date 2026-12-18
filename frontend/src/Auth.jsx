import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from './api'

export default function Auth({ login }) {
  const [isNew, setNew] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const go = useNavigate()
  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    if (isNew && f.password !== f.confirm) return setError('Konfirmasi kata sandi tidak sama.')
    if (isNew && !f.terms) return setError('Setujui syarat dan ketentuan dulu.')
    try {
      const u = await api(isNew ? '/register' : '/login', { name: f.name, email: f.email, password: f.password })
      login(u)
      go(u.role === 'admin' ? '/admin' : '/')
    } catch (err) { setError(err.message) }
  }
  const switchMode = () => { setNew(!isNew); setError('') }
  const field = 'w-full bg-white border border-cokelat/25 rounded-lg px-3 py-3'
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <aside className="hidden md:block relative bg-tua">
        <img key={isNew} src={isNew ? '/img/auth-daftar.webp' : '/img/auth-masuk.webp'} alt="" className="absolute inset-0 w-full h-full object-cover object-top fade-in" />
      </aside>
      <main className="bg-white p-6 md:p-8 flex flex-col">
        <Link to="/" className="self-end text-marun underline py-2">← Kembali ke Beranda</Link>
        <form onSubmit={submit} className="w-full max-w-sm m-auto flex flex-col gap-3 py-6">
          <Link to="/" className="md:hidden self-center flex items-center gap-2 mb-2"><img src="/logo.png" alt="" className="h-10 w-auto" /><span className="text-2xl font-bold text-marun serif">BUKA<span className="text-emas">ku</span></span></Link>
          <h1 className="text-2xl text-center">{isNew ? 'Daftar Akun' : 'Masuk ke Akun'}</h1>
          <p className="text-center mb-2">{isNew ? 'Isi data di bawah ini untuk membuat akun Anda' : 'Silakan masukkan email dan kata sandi Anda'}</p>
          {isNew && <label>Nama Lengkap<input name="name" required placeholder="Nama lengkap Anda" className={field} /></label>}
          <label>Email<input name="email" type="email" required placeholder="nama@email.com" className={field} /></label>
          <label>Kata Sandi
            <span className="relative block">
              <input name="password" type={show ? 'text' : 'password'} required minLength={8} placeholder="Minimal 8 karakter" className={field} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-marun underline">{show ? 'Sembunyikan' : 'Lihat'}</button>
            </span>
          </label>
          {isNew && <label>Konfirmasi Kata Sandi<input name="confirm" type={show ? 'text' : 'password'} required className={field} /></label>}
          {isNew && <label className="flex gap-2 items-center"><input name="terms" type="checkbox" className="w-5 h-5" />Saya setuju dengan syarat dan ketentuan</label>}
          {error && <p role="alert" className="text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}
          <button className="btn py-3">{isNew ? 'Daftar' : 'Masuk'}</button>
          <p className="text-center">{isNew ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" onClick={switchMode} className="text-marun font-semibold underline py-2">{isNew ? 'Masuk sekarang' : 'Daftar sekarang'}</button></p>
        </form>
      </main>
    </div>
  )
}
