import { Link } from 'react-router-dom'
import Reveal from './Reveal'

// Cerita toko ini fiktif. Silakan ubah nama, tahun, dan detailnya sesuai selera kelompok.
const PERJALANAN = [
  ['2021', 'Lapak di teras rumah', 'Bu Ratna, seorang guru SD di Tuban, mulai menjual buku bekas dan buku anak dari teras rumahnya. Pelanggan pertamanya tetangga dan wali murid.'],
  ['2023', 'Pesan lewat WhatsApp', 'Pesanan makin banyak. Buku mulai dikirim ke luar Tuban, dicatat di buku tulis, dan dikemas bergantian oleh Bu Ratna dan anaknya, Raka.'],
  ['2025', 'Belajar membuat toko online', 'Raka, yang waktu itu kuliah di jurusan informatika, menawarkan diri membuat toko online supaya catatan pesanan tidak lagi tercecer.'],
  ['2026', 'BUKAku dibuka', 'Toko online pertama kami dibuka dengan koleksi yang masih kecil, tetapi lengkap dari memilih buku sampai membayar.'],
]

const PEGANGAN = [
  ['Harga apa adanya', 'Harga yang tampil di katalog adalah harga yang dibayar, ditambah ongkir yang terlihat sebelum pesanan dibuat.'],
  ['Ulasan dari pembeli', 'Ulasan hanya bisa ditulis oleh orang yang pesanannya sudah dibayar, supaya tidak ada ulasan asal-asalan.'],
  ['Stok sesuai kenyataan', 'Kalau bukunya habis, kami tulis habis. Tidak ada pesanan yang dibatalkan karena barangnya ternyata tidak ada.'],
]

// GANTI nama dan peran sesuai anggota kelompok
const TIM = [
  { nama: 'Nama Anggota 1', peran: 'Product Manager dan desainer' },
  { nama: 'Nama Anggota 2', peran: 'Frontend developer' },
  { nama: 'Nama Anggota 3', peran: 'Backend developer' },
  { nama: 'Nama Anggota 4', peran: 'QA dan deployment' },
]

export default function Tentang() {
  return (
    <section className="max-w-6xl mx-auto p-4">
      <div className="grid md:grid-cols-2 gap-8 items-center mt-2">
        <img src="/img/banner-tentang.webp" alt="" className="w-full rounded-xl" />
        <div>
          <h1 className="text-3xl mb-3">Tentang BUKAku</h1>
          <p className="mb-3">BUKAku bermula dari satu rak buku di teras rumah di Tuban. Dari situ kami belajar bahwa orang tidak sekadar mencari buku, mereka mencari buku yang cocok untuk dirinya, dan butuh seseorang untuk bertanya.</p>
          <p className="mb-3">Sekarang rak itu pindah ke layar. Isinya masih buku-buku yang kami pilih satu per satu, dengan cara belanja yang sama sederhananya.</p>
          <Link to="/kategori" className="btn inline-block mt-2">Lihat koleksi</Link>
        </div>
      </div>

      <Reveal><h2 className="text-xl mt-12 mb-4">Perjalanan kami</h2>
      <ol className="border-l-2 border-marun/40 ml-2 flex flex-col gap-6 max-w-3xl">
        {PERJALANAN.map(([tahun, judul, isi]) => (
          <li key={tahun} className="pl-5 relative">
            <span aria-hidden="true" className="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-marun" />
            <p className="text-sm font-semibold text-marun">{tahun}</p>
            <p className="font-semibold">{judul}</p>
            <p>{isi}</p>
          </li>
        ))}
      </ol></Reveal>

      <Reveal><h2 className="text-xl mt-12 mb-3">Yang kami pegang</h2>
      <div className="grid md:grid-cols-3 gap-3">
        {PEGANGAN.map(([judul, isi]) => <div key={judul} className="card p-4"><p className="font-semibold mb-1">{judul}</p><p>{isi}</p></div>)}
      </div></Reveal>

      <Reveal><div className="grid md:grid-cols-2 gap-6 mt-12">
        <div><h2 className="text-xl mb-2">Visi</h2><p>Membuat siapa pun di Tuban dan sekitarnya mudah menemukan buku bacaan yang pas, tanpa harus ke kota besar.</p></div>
        <div><h2 className="text-xl mb-2">Misi</h2>
          <ul className="list-disc ml-5">
            <li>Memilih koleksi dengan teliti, bukan sekadar banyak.</li>
            <li>Menjaga harga, stok, dan status pesanan tetap jelas.</li>
            <li>Membalas pertanyaan pembeli dengan ramah.</li>
          </ul></div>
      </div></Reveal>

      <Reveal><h2 className="text-xl mt-12 mb-3">Tim</h2>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TIM.map((t) => <li key={t.nama} className="card p-4"><p className="font-semibold">{t.nama}</p><p className="text-sm">{t.peran}</p></li>)}
      </ul></Reveal>

      <p className="text-sm mt-12 border-t pt-4">Catatan: BUKAku adalah proyek akhir mata kuliah Multimedia di Universitas PGRI Ronggolawe Tuban. Cerita toko di atas fiktif. Pembayaran memakai Midtrans mode uji, harga dan stok hanya simulasi, dan data buku serta sampul berasal dari Open Library (openlibrary.org).</p>
    </section>
  )
}
