export const books = [
  { id: 1, title: 'Lentera Senja', author: 'Ran Pratama', category: 'Novel', price: 85000 },
  { id: 2, title: 'Dasar Pemrograman Web', author: 'Rian Pradana', category: 'Teknologi', price: 115000 },
  { id: 3, title: 'Resep Nusantara Legendaris', author: 'Rahmawati', category: 'Kuliner', price: 92000 },
  { id: 4, title: 'Petualangan Si Kancil Cilik', author: 'Kak Adi', category: 'Anak', price: 45000 },
]
// Warna label kategori, diambil dari warna ilustrasi pada banner
export const catColor = (c) => ({ Novel: '#C2307F', Teknologi: '#1D5FD6', Kuliner: '#C26B00', Anak: '#1F7A38', 'Pengembangan Diri': '#7A2E35', Sejarah: '#6B4A2B', Bisnis: '#8A6B00', Sains: '#0F766E' }[c] || '#7A2E35')
export const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID')
