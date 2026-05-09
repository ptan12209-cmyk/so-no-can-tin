-- ============================================
-- Sổ Nợ Căn Tin — Database Schema
-- Supabase PostgreSQL
-- ============================================

-- Bật extension để tạo UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. BẢNG CUSTOMERS (Khách hàng)
-- ============================================
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  unit TEXT NOT NULL,
  phone TEXT,
  balance INTEGER NOT NULL DEFAULT 0,
  last_transaction_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. BẢNG TRANSACTIONS (Giao dịch)
-- ============================================
CREATE TYPE transaction_type AS ENUM ('debt', 'payment');

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type transaction_type NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. INDEXES (Tối ưu truy vấn)
-- ============================================
CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_customers_full_name ON customers(full_name);

-- ============================================
-- 4. TRIGGER: Tự động cập nhật balance 
-- ============================================
CREATE OR REPLACE FUNCTION update_customer_balance()
RETURNS TRIGGER AS $$
DECLARE
  target_id UUID;
BEGIN
  -- Xác định customer_id cần cập nhật
  IF TG_OP = 'DELETE' THEN
    target_id := OLD.customer_id;
  ELSE
    target_id := NEW.customer_id;
  END IF;

  -- Tính lại balance và last_transaction_at
  UPDATE customers
  SET
    balance = COALESCE((
      SELECT
        SUM(CASE WHEN type = 'debt' THEN amount ELSE 0 END) -
        SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END)
      FROM transactions
      WHERE customer_id = target_id
    ), 0),
    last_transaction_at = (
      SELECT MAX(created_at) FROM transactions WHERE customer_id = target_id
    )
  WHERE id = target_id;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Gắn trigger vào bảng transactions
CREATE TRIGGER trigger_update_balance
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_customer_balance();

-- ============================================
-- 5. VIEW: customer_debt_summary
-- ============================================
CREATE OR REPLACE VIEW customer_debt_summary AS
SELECT
  id AS customer_id,
  full_name,
  unit,
  balance AS total_debt,
  last_transaction_at
FROM customers;

-- ============================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Ứng dụng này dùng mã PIN ở frontend để bảo vệ, nên ta có thể cho phép access public
-- Nhưng chỉ để đọc/ghi từ ứng dụng (có valid anon key)
CREATE POLICY "customers_all_access" ON customers
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "transactions_all_access" ON transactions
  FOR ALL USING (true) WITH CHECK (
    amount > 0
    AND type IN ('debt', 'payment')
  );
