-- ============================================
-- Migration: Thêm bảng CANTEENS (Căn Tin)
-- Chạy file này trên Supabase SQL Editor
-- ============================================

-- 1. Tạo bảng canteens
CREATE TABLE IF NOT EXISTS canteens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Thêm cột canteen_id vào customers (nullable để hỗ trợ KH cũ)
ALTER TABLE customers ADD COLUMN IF NOT EXISTS canteen_id UUID REFERENCES canteens(id) ON DELETE SET NULL;

-- 3. Index cho truy vấn nhanh
CREATE INDEX IF NOT EXISTS idx_customers_canteen_id ON customers(canteen_id);

-- 4. Cập nhật View
CREATE OR REPLACE VIEW customer_debt_summary AS
SELECT
  c.id AS customer_id,
  c.full_name,
  c.unit,
  c.balance AS total_debt,
  c.last_transaction_at,
  c.canteen_id
FROM customers c;

-- 5. RLS cho canteens
ALTER TABLE canteens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "canteens_all_access" ON canteens
  FOR ALL USING (true) WITH CHECK (true);

-- 6. Cấp quyền
GRANT ALL ON canteens TO anon;
GRANT ALL ON canteens TO authenticated;
GRANT SELECT ON customer_debt_summary TO anon;
GRANT SELECT ON customer_debt_summary TO authenticated;
