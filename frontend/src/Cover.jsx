// Sampul sementara: dipakai sampai ada gambar sampul asli
export default function Cover({ title, small, w }) {
  return (
    <div className={`${w || (small ? 'w-24' : 'w-36')} aspect-[2/3] mx-auto rounded-md bg-gradient-to-br from-marun to-tua text-krem p-3 flex flex-col justify-between shadow-md`}>
      <span className="h-1 w-8 bg-emas rounded" />
      <span className="font-bold leading-tight" style={{ fontFamily: 'Georgia, serif' }}>{title}</span>
      <span className="text-xs text-emas">BUKAku</span>
    </div>
  )
}
