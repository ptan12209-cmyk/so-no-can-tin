# Nhật Ký Phát Triển: Sổ Nợ Căn Tin

Dự án Web App quản lý công nợ (PWA) dành riêng cho người lớn tuổi, tập trung vào sự tối giản và hiệu quả.

## 🛠️ Công Nghệ Sử Dụng
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript.
- **Styling:** Tailwind CSS (v4 compatible), AI Labs Design System.
- **Backend:** Supabase (PostgreSQL, RLS, Triggers, Views).
- **State Management:** TanStack Query v5, Zustand.
- **Icons:** Lucide React.

## 📈 Các Giai Đoạn Phát Triển

### Phase 1: Khởi Tạo & Database
- Thiết lập dự án Next.js thay thế cho bản Vite cũ.
- Xây dựng Schema Database: Bảng `customers`, `transactions`.
- Tạo View `customer_debt_summary` và Trigger tự động tính toán số dư (`balance`).

### Phase 2: Design System & Components
- Triển khai **AI Labs Design Tokens** (IBM Plex, Tertiary Green).
- Xây dựng bộ UI Components: `Button`, `Card`, `Input`, `BottomSheet`, `Skeleton`, `ConfirmDialog`.
- Đảm bảo tất cả touch target đạt chuẩn mobile-first cho người cao tuổi.

### Phase 3: Tính Năng Cốt Lõi (Core Logic)
- Kết nối Supabase SDK với cấu hình Header `apikey` mới.
- Dashboard: Hiển thị tổng nợ, tìm kiếm và sắp xếp khách hàng.
- Chi tiết khách hàng: Ghi nợ/Thanh toán với mệnh giá nhanh.
- Lịch sử giao dịch: Phân trang và hiển thị thời gian tương đối.

### Phase 4: Quản Lý Khách Hàng & PWA
- Form thêm mới và chỉnh sửa thông tin khách hàng.
- Tính năng xóa khách hàng (Cascade delete giao dịch).
- Cấu hình PWA: `manifest.json`, `favicon.svg`, Metadata cho iOS/Android.

### Phase 5: Polish & Security (Hoàn Thiện)
- **Bảo mật:** Màn hình khóa PIN 4 số (Zustand + LocalStorage).
- **Thống kê:** Trang tổng hợp nợ theo đơn vị và tính năng Copy danh sách nợ.
- **UX:** Skeleton loading animation, nút Refresh dữ liệu, Empty states hướng dẫn người dùng.
- **Fix:** Xử lý triệt để lỗi 401 Unauthorized và đồng bộ hóa hydration.

## 📋 Trạng Thái Hiện Tại
- **Build Status:** ✅ Thành công 100% (0 errors, 0 warnings).
- **Database:** ✅ Đã kết nối và phân quyền chính xác.
- **PWA:** ✅ Sẵn sàng cài đặt lên màn hình chính.

---
*Ngày tạo file: 09/05/2026*
