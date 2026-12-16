export default function Footer() {
  return (
    <footer className="bg-cokelat text-krem text-sm border-t-4 border-emas">
      <div className="max-w-6xl mx-auto px-4 py-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 font-bold text-lg serif"><img src="/logo.png" alt="" className="w-9 h-9 rounded" />BUKA<span className="text-emas">ku</span></p>
          <p>Toko buku online untuk proyek UAS Multimedia.</p>
        </div>
        <div><p className="font-semibold mb-2">Hubungi Kami</p><p>Alamat: Tuban, Jawa Timur</p><p>Email: halo@bukaku.example</p></div>
        <div><p className="font-semibold mb-2">Cara Belanja</p><ol className="list-decimal ml-5"><li>Pilih buku</li><li>Tambahkan ke keranjang</li><li>Selesaikan pembayaran</li><li>Buku dikirim ke rumah</li></ol></div>
        <div><p className="font-semibold mb-2">Pembayaran</p><ul className="list-disc ml-5"><li>QRIS dan e-wallet</li><li>Virtual account bank</li><li>Mode uji (Midtrans sandbox)</li></ul></div>
      </div>
      <p className="border-t border-krem/20 py-4 text-center">© 2026 BUKAku. Data buku dan sampul dari Open Library (openlibrary.org); harga dan stok hanya simulasi.</p>
    </footer>
  )
}
