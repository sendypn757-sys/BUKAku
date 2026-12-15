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
const session = (u) => ({ name: u.name, email: u.email, token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '1d' }) })
const auth = (req, res, next) => {
  try { req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET); next() }
  catch { fail(res, 401, 'Silakan masuk lagi.') }
}

app.get('/api/books', async (req, res) => res.json((await pool.query('SELECT * FROM books ORDER BY id')).rows))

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
  "SELECT id, 'BKK-' || id AS no, total, status FROM orders WHERE user_id=$1 ORDER BY id DESC", [req.user.id])).rows))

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
  if (status && status !== o.status) await pool.query('UPDATE orders SET status=$1 WHERE id=$2', [status, o.id])
  res.json({ status: status || o.status })
})

// Webhook dari Midtrans (butuh alamat publik, aktif setelah deploy)
app.post('/api/midtrans/notification', async (req, res) => {
  const { order_id = '', status_code = '', gross_amount = '', signature_key = '', transaction_status } = req.body
  const expected = crypto.createHash('sha512').update(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY).digest('hex')
  if (signature_key !== expected) return fail(res, 403, 'Tanda tangan tidak valid.')
  const status = statusOf(transaction_status)
  if (status) await pool.query('UPDATE orders SET status=$1 WHERE id=$2', [status, Number(order_id.replace('BKK-', ''))])
  res.json({ ok: true })
})

app.listen(PORT, () => console.log(`API jalan di port ${PORT}`))
