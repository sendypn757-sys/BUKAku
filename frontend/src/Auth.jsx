import { api } from './api'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Auth({ login }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const go = useNavigate()
  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    try { login(await api(isNew ? '/register' : '/login', f)); go('/profil') }
    catch (err) { setError(err.message) }
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto p-4 flex flex-col gap-3">
      <h1 className="text-2xl">{isNew ? 'Daftar akun' : 'Masuk ke akun'}</h1>
      {isNew && <input name="name" required placeholder="Nama lengkap" className="field" />}
      <input name="email" type="email" required placeholder="Email" className="field" />
      <input name="password" type="password" required placeholder="Kata sandi" className="field" />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="btn">{isNew ? 'Daftar' : 'Masuk'}</button>
      <button type="button" onClick={() => setNew(!isNew)} className="underline py-2">
        {isNew ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
      </button>
    </form>
  )
}
