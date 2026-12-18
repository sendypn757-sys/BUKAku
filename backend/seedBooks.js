// Mengisi 50 buku asli. Data sampul dan ISBN diambil dari Open Library (openlibrary.org).
// Jalankan: npm run seed            (menambah/memperbarui)
//           npm run seed -- --reset (hapus dulu buku yang belum pernah dipesan)
import { readFileSync } from 'fs'
import { pool } from './db.js'

const list = JSON.parse(readFileSync(new URL('./data/books.json', import.meta.url), 'utf8'))
const base = { Novel: 85000, Teknologi: 175000, Kuliner: 150000, Anak: 70000, 'Pengembangan Diri': 100000, Sejarah: 120000, Bisnis: 140000, Sains: 130000 }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const enc = encodeURIComponent

if (process.argv.includes('--reset')) {
  await pool.query('DELETE FROM books WHERE id NOT IN (SELECT book_id FROM order_items)')
  console.log('Buku lama yang belum pernah dipesan sudah dihapus.')
}

let noCover = 0
for (const [i, b] of list.entries()) {
  let cover = null, isbn = null
  try {
    const url = `https://openlibrary.org/search.json?title=${enc(b.title)}&author=${enc(b.author)}&limit=5&fields=cover_i,isbn`
    let res = await fetch(url, { headers: { 'User-Agent': 'BUKAku-proyek-kuliah' } })
    if (res.status === 429) { await sleep(3000); res = await fetch(url, { headers: { 'User-Agent': 'BUKAku-proyek-kuliah' } }) }
    const doc = (await res.json()).docs?.find((d) => d.cover_i)
    if (doc) { cover = `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`; isbn = doc.isbn?.[0] ?? null }
  } catch { /* tanpa internet: sampul dikosongkan */ }
  if (!cover) { noCover++; console.log('Tanpa sampul:', b.title) }
  const price = Math.round((base[b.category] * (0.8 + ((i * 37) % 40) / 100)) / 500) * 500
  const stock = 5 + ((i * 13) % 26)
  await pool.query(
    `INSERT INTO books (title, author, category, price, stock, cover_url, isbn) VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (title) DO UPDATE SET author=$2, category=$3,
       cover_url=COALESCE($6, books.cover_url), isbn=COALESCE($7, books.isbn)`,
    [b.title, b.author, b.category, price, stock, cover, isbn])
  if ((i + 1) % 20 === 0) console.log(`${i + 1} dari ${list.length} buku diproses...`)
  await sleep(250)
}
const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM books')
console.log(`Selesai. Total buku: ${rows[0].n}. Tanpa sampul: ${noCover}.`)
await pool.end()
