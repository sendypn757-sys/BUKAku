import { Component } from 'react'

// Menampilkan pesan error di layar, bukan halaman kosong
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl mb-2">Terjadi kesalahan</h1>
        <p className="mb-3">Coba muat ulang halaman. Jika masih terjadi, kirim pesan di bawah ini ke tim.</p>
        <pre className="bg-white border rounded-lg p-3 text-sm whitespace-pre-wrap">{String(this.state.error?.message || this.state.error)}</pre>
        <button onClick={() => location.reload()} className="btn mt-3">Muat ulang</button>
      </div>
    )
  }
}
