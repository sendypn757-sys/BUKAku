export const books = [
  { id: 1, title: 'Lentera Senja', author: 'Ran Pratama', category: 'Novel', price: 85000 },
  { id: 2, title: 'Dasar Pemrograman Web', author: 'Rian Pradana', category: 'Teknologi', price: 115000 },
  { id: 3, title: 'Resep Nusantara Legendaris', author: 'Rahmawati', category: 'Kuliner', price: 92000 },
  { id: 4, title: 'Petualangan Si Kancil Cilik', author: 'Kak Adi', category: 'Anak', price: 45000 },
]
export const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID')
