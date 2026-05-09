-- ============================================
-- Sửa lỗi Permission: Cấp quyền cho role anon
-- truy cập View customer_debt_summary
-- Chạy file này trên Supabase SQL Editor
-- ============================================

-- Cấp quyền SELECT trên View cho anon và authenticated
GRANT SELECT ON customer_debt_summary TO anon;
GRANT SELECT ON customer_debt_summary TO authenticated;

-- Đảm bảo RLS policies vẫn hoạt động cho bảng gốc
-- (đã có sẵn từ schema.sql, nhưng kiểm tra lại)
GRANT ALL ON customers TO anon;
GRANT ALL ON customers TO authenticated;
GRANT ALL ON transactions TO anon;
GRANT ALL ON transactions TO authenticated;

-- Cấp quyền sử dụng sequences (cần thiết cho INSERT)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
