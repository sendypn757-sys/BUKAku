CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'buyer');
CREATE TABLE IF NOT EXISTS books (id SERIAL PRIMARY KEY, title TEXT UNIQUE NOT NULL, author TEXT NOT NULL, category TEXT NOT NULL, price INT NOT NULL CHECK (price >= 0), stock INT NOT NULL CHECK (stock >= 0));
CREATE TABLE IF NOT EXISTS orders (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users, recipient TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, total INT NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Menunggu pembayaran', created_at TIMESTAMPTZ DEFAULT now());
ALTER TABLE orders ADD COLUMN IF NOT EXISTS snap_token TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS resi TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;
CREATE TABLE IF NOT EXISTS reviews (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users, book_id INT NOT NULL REFERENCES books ON DELETE CASCADE, rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5), comment TEXT, created_at TIMESTAMPTZ DEFAULT now(), UNIQUE (user_id, book_id));
CREATE TABLE IF NOT EXISTS order_items (order_id INT REFERENCES orders ON DELETE CASCADE, book_id INT REFERENCES books, qty INT NOT NULL CHECK (qty > 0), price INT NOT NULL, PRIMARY KEY (order_id, book_id));
INSERT INTO books (title, author, category, price, stock) VALUES
('Lentera Senja','Ran Pratama','Novel',85000,14),
('Dasar Pemrograman Web','Rian Pradana','Teknologi',115000,10),
('Resep Nusantara Legendaris','Rahmawati','Kuliner',92000,8),
('Petualangan Si Kancil Cilik','Kak Adi','Anak',45000,20)
ON CONFLICT (title) DO NOTHING;
