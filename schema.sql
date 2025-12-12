-- PT. Smart CRM - Clean Schema
-- Berdasarkan Kamus Data Sederhana
-- Database: PostgreSQL (Supabase)

-- ============================================
-- 1. MEMBERSIHKAN DATABASE LAMA
-- ============================================
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS leads CASCADE;
-- Hapus tabel users jika ada sisa dari sebelumnya
DROP TABLE IF EXISTS users CASCADE; 

-- ============================================
-- 2. TABEL LEADS (Calon Pelanggan)
-- ============================================
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  -- Status sesuai alur: New -> In Progress -> Converted / Rejected
  status VARCHAR(20) NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Converted', 'Rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 3. TABEL PRODUCTS (Layanan Internet)
-- ============================================
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  price DECIMAL(12, 2) NOT NULL CHECK (price > 0),
  category VARCHAR(50) NOT NULL, -- Residential / Business
  speed VARCHAR(20) NOT NULL,    -- Contoh: 50 Mbps
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 4. TABEL PROJECTS (Proses Pengajuan)
-- ============================================
CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  -- Status: Pending (Menunggu), Approved, Rejected
  status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 5. TABEL CUSTOMERS (Pelanggan Aktif)
-- ============================================
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE, -- Relasi One-to-One
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  monthly_price DECIMAL(12, 2) NOT NULL, -- Snapshot harga saat deal
  status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 6. DATA DUMMY (SEEDING)
-- ============================================

-- Insert Products
INSERT INTO products (name, price, category, speed) VALUES
('Smart Home 20 Mbps', 250000, 'Residential', '20 Mbps'),
('Smart Home 50 Mbps', 350000, 'Residential', '50 Mbps'),
('Smart Biz 100 Mbps', 750000, 'Business', '100 Mbps');

-- Insert Leads (Tanpa Sales ID)
INSERT INTO leads (name, phone, address, status) VALUES
('Toko Makmur Jaya', '08123456789', 'Jl. Ahmad Yani No. 10', 'New'),
('Ibu Siska', '08198765432', 'Perumahan Indah Blok A1', 'New'),
('PT. Teknologi Maju', '0215556667', 'Gedung Cyber Lt. 5', 'In Progress');

-- Insert Project (Contoh: PT. Teknologi Maju sedang mengajukan Smart Biz)
INSERT INTO projects (lead_id, product_id, status) VALUES
(3, 3, 'Pending');

-- ============================================
-- CHECK DATA
-- ============================================
SELECT * FROM products;
SELECT * FROM leads;