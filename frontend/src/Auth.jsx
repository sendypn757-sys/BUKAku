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
      login(await api(isNew ? '/register' : '/login', { name: f.name, email: f.email, password: f.password }))
      go('/')
    } catch (err) { setError(err.message) }
  }
  const switchMode = () => { setNew(!isNew); setError('') }
  const field = 'w-full bg-white border border-emas/60 rounded-lg px-3 py-3'
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <aside className="bg-marun text-krem p-8 md:p-12 flex flex-col gap-6 relative overflow-hidden">
        <Link to="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="" className="w-12 h-12 rounded-lg" />
          <span className="leading-tight"><span className="block text-2xl font-bold serif">BUKA<span className="text-emas">ku</span></span><span className="text-sm">Toko Buku Online</span></span>
        </Link>
        <h1 className="text-3xl md:text-4xl mt-4">{isNew ? <>Ayo Bergabung <span className="text-emas">Sekarang!</span></> : <>Selamat Datang <span className="text-emas">Kembali!</span></>}</h1>
        <p className="max-w-sm">{isNew ? 'Daftar akun BUKAku dan mulailah petualangan membaca serta dapatkan akses buku favoritmu.' : 'Masuk ke akun BUKAku untuk melanjutkan bacaan dan pantau pesanan bukumu.'}</p>
        <div aria-hidden="true" className="hidden md:flex items-end gap-2 mt-auto h-48">
          {[['h-24', 'bg-emas'], ['h-40', 'bg-krem'], ['h-32', 'bg-tua'], ['h-44', 'bg-emas'], ['h-28', 'bg-krem'], ['h-36', 'bg-tua']].map(([h, c], i) => (
            <span key={i} className={`${h} ${c} w-8 rounded-t-md ${i % 2 ? '-rotate-3' : 'rotate-2'}`} />))}
        </div>
      </aside>
      <main className="bg-krem p-8 flex flex-col">
        <Link to="/" className="self-end text-marun underline py-2">← Kembali ke Beranda</Link>
        <form onSubmit={submit} className="w-full max-w-sm m-auto flex flex-col gap-3 py-6">
          <h2 className="text-2xl text-center">{isNew ? 'Daftar Akun' : 'Masuk ke Akun'}</h2>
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
          <button className="bg-emas text-cokelat rounded-lg py-3 font-semibold hover:brightness-95">{isNew ? 'Daftar' : 'Masuk'}</button>
          <p className="text-center">{isNew ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" onClick={switchMode} className="text-marun font-semibold underline py-2">{isNew ? 'Masuk sekarang' : 'Daftar sekarang'}</button></p>
        </form>
      </main>
    </div>
  )
}
