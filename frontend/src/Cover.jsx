import { useState } from 'react'

// Sampul buku. Memakai gambar dari cover_url; jika kosong atau gagal dimuat, tampil sampul buatan kode.
export default function Cover({ title, src, small, w, mini }) {
  const [bad, setBad] = useState(null)
  const width = w || (small ? 'w-24' : 'w-36')
  if (src && bad !== src) {
    return <img src={src} alt={`Sampul buku ${title}`} loading="lazy" onError={() => setBad(src)}
      className={`${width} aspect-[2/3] object-cover mx-auto rounded-md shadow-md bg-white`} />
  }
  return (
    <div className={`${width} aspect-[2/3] mx-auto rounded-md bg-gradient-to-br from-marun to-tua text-krem p-2 flex flex-col justify-between shadow-md`}>
      <span className="h-1 w-6 bg-emas rounded" />
      {!mini && <span className="font-bold leading-tight text-sm" style={{ fontFamily: 'Georgia, serif' }}>{title}</span>}
      {!mini && <span className="text-xs text-emas">BUKAku</span>}
    </div>
  )
}
