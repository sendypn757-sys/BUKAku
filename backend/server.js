import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { pool } from './db.js'

const { JWT_SECRET, PORT = 3000 } = process.env
if (!JWT_SECRET) throw new Error('JWT_SECRET belum diisi di .env')
const app = express()
app.use(helmet(), express.json())
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 })
const fail = (res, code, message) => res.status(code).json({ message })
const session = (u) => ({ name: u.name, email: u.email, role: u.role, token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '1d' }) })
const auth = (req, res, next) => {
  try { req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET); next() }
  catch { fail(res, 401, 'Silakan masuk lagi.') }
}

const STATUSES = ['Menunggu pembayaran', 'Dibayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dibatalkan']
// Mengubah status pesanan; jika dibatalkan, stok buku dikembalikan (hanya sekali)
async function setStatus(id, status, resi) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const old = (await db.query('SELECT status FROM orders WHERE id=$1 FOR UPDATE', [id])).rows[0]?.status
    if (!old || old === 'Dibatalkan') { await db.query('ROLLBACK'); return false }
    await db.query('UPDATE orders SET status=$1, resi=COALESCE($2, resi) WHERE id=$3', [status, resi ?? null, id])
    if (status === 'Dibatalkan') await db.query(
      'UPDATE books b SET stock = b.stock + oi.qty FROM order_items oi WHERE oi.order_id=$1 AND b.id=oi.book_id', [id])
    await db.query('COMMIT')
    return true
  } catch (e) { await db.query('ROLLBACK'); throw e } finally { db.release() }
}
const admin = async (req, res, next) => {
  const u = (await pool.query('SELECT role FROM users WHERE id=$1', [req.user.id])).rows[0]
  if (u?.role !== 'admin') return fail(res, 403, 'Khusus admin.')
  next()
}
const validBook = (b) => b.title?.trim() && b.author?.trim() && b.category?.trim() &&
  Number.isInteger(b.price) && b.price >= 0 && Number.isInteger(b.stock) && b.stock >= 0 &&
  (!b.cover_url || /^https:\/\//.test(b.cover_url.trim()))
const PAID = "('Dibayar','Dikemas','Dikirim','Selesai')"

app.get('/api/admin/stats', auth, admin, async (req, res) => {
  const q = (sql) => pool.query(sql).then((r) => r.rows)
  const [[sales], [newOrders], low, [users]] = await Promise.all([
    q(`SELECT COALESCE(SUM(total),0)::int AS v FROM orders WHERE status IN ${PAID}`),
    q("SELECT COUNT(*)::int AS v FROM orders WHERE status='Dibayar'"),
    q('SELECT id, title, stock FROM books WHERE stock < 5 ORDER BY stock'),
    q("SELECT COUNT(*)::int AS v FROM users WHERE role='buyer'")])
  res.json({ sales: sales.v, newOrders: newOrders.v, lowStock: low, users: users.v })
})

app.post('/api/admin/books', auth, admin, async (req, res) => {
  const b = req.body
  if (!validBook(b)) return fail(res, 400, 'Data buku tidak valid.')
  const q = await pool.query('INSERT INTO books (title,author,category,price,stock,cover_url) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (title) DO NOTHING RETURNING *',
    [b.title.trim(), b.author.trim(), b.category.trim(), b.price, b.stock, b.cover_url?.trim() || null])
  q.rows[0] ? res.status(201).json(q.rows[0]) : fail(res, 409, 'Judul sudah ada.')
})
app.put('/api/admin/books/:id', auth, admin, async (req, res) => {
  const b = req.body
  if (!validBook(b)) return fail(res, 400, 'Data buku tidak valid.')
  const q = await pool.query('UPDATE books SET title=$1,author=$2,category=$3,price=$4,stock=$5,cover_url=$6 WHERE id=$7 RETURNING *',
    [b.title.trim(), b.author.trim(), b.category.trim(), b.price, b.stock, b.cover_url?.trim() || null, Number(req.params.id)])
  q.rows[0] ? res.json(q.rows[0]) : fail(res, 404, 'Buku tidak ditemukan.')
})
app.delete('/api/admin/books/:id', auth, admin, async (req, res) => {
  try { await pool.query('DELETE FROM books WHERE id=$1', [Number(req.params.id)]); res.json({ ok: true }) }
  catch (e) { if (e.code === '23503') return fail(res, 409, 'Buku sudah pernah dipesan, tidak bisa dihapus. Ubah stoknya menjadi 0.'); throw e }
})

app.get('/api/admin/orders', auth, admin, async (req, res) => res.json((await pool.query(
  "SELECT o.id, 'BKK-' || o.id AS no, o.total, o.status, o.resi, o.recipient, o.created_at, u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC")).rows))
app.put('/api/admin/orders/:id', auth, admin, async (req, res) => {
  const { status, resi } = req.body
  if (!STATUSES.includes(status)) return fail(res, 400, 'Status tidak valid.')
  const ok = await setStatus(Number(req.params.id), status, resi?.trim() || null)
  ok ? res.json({ ok: true }) : fail(res, 409, 'Pesanan tidak ditemukan atau sudah dibatalkan.')
})
app.get('/api/admin/users', auth, admin, async (req, res) => res.json((await pool.query(
  "SELECT id, name, email, role FROM users ORDER BY id")).rows))

app.get('/api/books', async (req, res) => res.json((await pool.query(
  `SELECT b.*, COALESCE(ROUND(AVG(r.rating),1),0)::float AS rating, COUNT(r.id)::int AS reviews
   FROM books b LEFT JOIN reviews r ON r.book_id=b.id GROUP BY b.id ORDER BY b.id`)).rows))

app.get('/api/books/:id/reviews', async (req, res) => res.json((await pool.query(
  `SELECT r.rating, r.comment, r.created_at, u.name FROM reviews r JOIN users u ON u.id=r.user_id
   WHERE r.book_id=$1 ORDER BY r.id DESC`, [Number(req.params.id)])).rows))

// Hanya pembeli yang pesanannya sudah dibayar yang boleh memberi ulasan
app.post('/api/books/:id/reviews', auth, async (req, res) => {
  const { rating, comment = '' } = req.body
  const bookId = Number(req.params.id)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 500) return fail(res, 400, 'Rating 1-5, komentar maksimal 500 karakter.')
  const bought = await pool.query(
    `SELECT 1 FROM order_items oi JOIN orders o ON o.id=oi.order_id
     WHERE o.user_id=$1 AND oi.book_id=$2 AND o.status IN ${PAID} LIMIT 1`, [req.user.id, bookId])
  if (!bought.rows[0]) return fail(res, 403, 'Ulasan hanya untuk buku yang sudah kamu beli dan bayar.')
  await pool.query(
    `INSERT INTO reviews (user_id, book_id, rating, comment) VALUES ($1,$2,$3,$4)
     ON CONFLICT (user_id, book_id) DO UPDATE SET rating=$3, comment=$4`, [req.user.id, bookId, rating, comment.trim()])
  res.status(201).json({ ok: true })
})

app.get('/api/me', auth, async (req, res) => res.json((await pool.query(
  'SELECT name, email, phone, address FROM users WHERE id=$1', [req.user.id])).rows[0]))
app.put('/api/me', auth, async (req, res) => {
  const { name, phone = '', address = '' } = req.body
  if (!name?.trim()) return fail(res, 400, 'Nama wajib diisi.')
  await pool.query('UPDATE users SET name=$1, phone=$2, address=$3 WHERE id=$4', [name.trim(), phone.trim(), address.trim(), req.user.id])
  res.json({ name: name.trim() })
})
app.put('/api/me/password', auth, limit, async (req, res) => {
  const { oldPassword = '', newPassword = '' } = req.body
  if (newPassword.length < 8) return fail(res, 400, 'Kata sandi baru minimal 8 karakter.')
  const u = (await pool.query('SELECT password_hash FROM users WHERE id=$1', [req.user.id])).rows[0]
  if (!(await bcrypt.compare(oldPassword, u.password_hash))) return fail(res, 401, 'Kata sandi lama salah.')
  await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(newPassword, 10), req.user.id])
  res.json({ ok: true })
})

app.post('/api/register', limit, async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password || password.length < 8) return fail(res, 400, 'Lengkapi data, kata sandi minimal 8 karakter.')
  const q = await pool.query('INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING *',
    [name, email.toLowerCase(), await bcrypt.hash(password, 10)])
  if (!q.rows[0]) return fail(res, 409, 'Email sudah terdaftar.')
  res.status(201).json(session(q.rows[0]))
})

app.post('/api/login', limit, async (req, res) => {
  const { email = '', password = '' } = req.body
  const u = (await pool.query('SELECT * FROM users WHERE email=$1', [email.toLowerCase()])).rows[0]
  if (!u || !(await bcrypt.compare(password, u.password_hash))) return fail(res, 401, 'Email atau kata sandi salah.')
  res.json(session(u))
})

app.get('/api/orders', auth, async (req, res) => res.json((await pool.query(
  `SELECT o.id, 'BKK-' || o.id AS no, o.total, o.status, o.resi, o.created_at,
     COALESCE((SELECT json_agg(json_build_object('id', b.id, 'title', b.title, 'qty', oi.qty, 'price', oi.price))
               FROM order_items oi JOIN books b ON b.id=oi.book_id WHERE oi.order_id=o.id), '[]') AS items
   FROM orders o WHERE o.user_id=$1 ORDER BY o.id DESC`, [req.user.id])).rows))

app.post('/api/orders', auth, async (req, res) => {
  const { recipient, phone, address, items } = req.body
  if (!recipient || !phone || !address || !Array.isArray(items) || !items.length ||
      items.some((i) => !Number.isInteger(i.qty) || i.qty < 1 || !Number.isInteger(i.id))) return fail(res, 400, 'Data pesanan tidak lengkap.')
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const id = (await db.query('INSERT INTO orders (user_id,recipient,phone,address) VALUES ($1,$2,$3,$4) RETURNING id',
      [req.user.id, recipient, phone, address])).rows[0].id
    let total = 15000
    for (const item of items) {
      const book = (await db.query('UPDATE books SET stock=stock-$1 WHERE id=$2 AND stock>=$1 RETURNING price', [item.qty, item.id])).rows[0]
      if (!book) { await db.query('ROLLBACK'); return fail(res, 409, 'Stok tidak cukup.') }
      await db.query('INSERT INTO order_items VALUES ($1,$2,$3,$4)', [id, item.id, item.qty, book.price])
      total += book.price * item.qty
    }
    await db.query('UPDATE orders SET total=$1 WHERE id=$2', [total, id])
    await db.query('COMMIT')
    res.status(201).json({ no: 'BKK-' + id, total })
  } catch (e) { await db.query('ROLLBACK'); throw e }
  finally { db.release() }
})

const { MIDTRANS_SERVER_KEY, MIDTRANS_CLIENT_KEY } = process.env
const basic = () => 'Basic ' + Buffer.from(MIDTRANS_SERVER_KEY + ':').toString('base64')
const midtrans = async (url, options) => {
  const r = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: basic() } })
  return { ok: r.ok, data: await r.json().catch(() => ({})) }
}
const statusOf = (s) => (['settlement', 'capture'].includes(s) ? 'Dibayar' : s === 'pending' ? 'Menunggu pembayaran' : ['deny', 'cancel', 'expire', 'failure'].includes(s) ? 'Dibatalkan' : null)
const myOrder = async (req, id) => (await pool.query('SELECT * FROM orders WHERE id=$1 AND user_id=$2', [id, req.user.id])).rows[0]

// Membuat token pembayaran Snap untuk satu pesanan
app.post('/api/orders/:id/pay', auth, async (req, res) => {
  if (!MIDTRANS_SERVER_KEY || !MIDTRANS_CLIENT_KEY) return fail(res, 500, 'Kunci Midtrans belum diisi di .env.')
  const o = await myOrder(req, Number(req.params.id))
  if (!o) return fail(res, 404, 'Pesanan tidak ditemukan.')
  if (o.status !== 'Menunggu pembayaran') return fail(res, 409, 'Pesanan ini tidak menunggu pembayaran.')
  if (!o.snap_token) {
    const r = await midtrans('https://app.sandbox.midtrans.com/snap/v1/transactions', { method: 'POST', body: JSON.stringify({
      transaction_details: { order_id: 'BKK-' + o.id, gross_amount: o.total },
      customer_details: { first_name: o.recipient, phone: o.phone } }) })
    if (!r.ok) return fail(res, 502, 'Midtrans menolak permintaan. Cek Server Key.')
    o.snap_token = r.data.token
    await pool.query('UPDATE orders SET snap_token=$1 WHERE id=$2', [o.snap_token, o.id])
  }
  res.json({ token: o.snap_token, clientKey: MIDTRANS_CLIENT_KEY })
})

// Menanyakan status ke Midtrans (bisa dipakai di localhost tanpa webhook)
app.post('/api/orders/:id/sync', auth, async (req, res) => {
  const o = await myOrder(req, Number(req.params.id))
  if (!o) return fail(res, 404, 'Pesanan tidak ditemukan.')
  const r = await midtrans(`https://api.sandbox.midtrans.com/v2/BKK-${o.id}/status`)
  const status = r.ok && statusOf(r.data.transaction_status)
  if (status && status !== o.status) await setStatus(o.id, status)
  res.json({ status: status || o.status })
})

// Webhook dari Midtrans (butuh alamat publik, aktif setelah deploy)
app.post('/api/midtrans/notification', async (req, res) => {
  const { order_id = '', status_code = '', gross_amount = '', signature_key = '', transaction_status } = req.body
  const expected = crypto.createHash('sha512').update(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY).digest('hex')
  if (signature_key !== expected) return fail(res, 403, 'Tanda tangan tidak valid.')
  const status = statusOf(transaction_status)
  if (status) await setStatus(Number(order_id.replace('BKK-', '')), status)
  res.json({ ok: true })
})

app.listen(PORT, () => console.log(`API jalan di port ${PORT}`))
