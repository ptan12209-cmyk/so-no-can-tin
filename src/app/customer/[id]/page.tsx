"use client";

export const dynamic = 'force-dynamic';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useCustomerDetail } from '@/hooks/useCustomerDetail';
import { useTransactionMutation } from '@/hooks/useTransactionMutation';
import { useDeleteCustomer } from '@/hooks/useCustomerMutation';
import { formatCurrency, formatDate } from '@/utils/format';
import type { TransactionType } from '@/types/database';
import { ArrowLeft, TrendingDown, TrendingUp, Trash2, Pencil } from 'lucide-react';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Input from '@/components/Input';
import BottomSheet from '@/components/BottomSheet';
import ConfirmDialog from '@/components/ConfirmDialog';
import toast from 'react-hot-toast';

const QUICK_AMOUNTS = [10000, 15000, 20000, 50000, 100000];

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { customer, transactions, isLoading, error } = useCustomerDetail(id);
  const mutation = useTransactionMutation();
  const deleteMutation = useDeleteCustomer();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetType, setSheetType] = useState<TransactionType>('debt');
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const openSheet = (type: TransactionType) => {
    setSheetType(type);
    setAmount(0);
    setNote('');
    setSheetOpen(true);
  };

  const handleSubmitRequest = () => {
    if (amount <= 0) {
      toast.error('Vui lòng nhập số tiền hợp lệ');
      return;
    }
    if (amount > 100_000_000) {
      toast.error('Số tiền không được vượt quá 100 triệu');
      return;
    }
    // Show confirm dialog instead of submitting directly
    setConfirmOpen(true);
  };

  const handleConfirmedSubmit = () => {
    setConfirmOpen(false);
    mutation.mutate(
      {
        customer_id: id,
        type: sheetType,
        amount,
        note: note || undefined,
      },
      {
        onSuccess: () => {
          toast.success(sheetType === 'debt' ? 'Đã ghi nợ' : 'Đã thanh toán');
          setSheetOpen(false);
        },
        onError: () => {
          toast.error('Có lỗi xảy ra, vui lòng thử lại');
        },
      }
    );
  };

  const addQuickAmount = (value: number) => {
    setAmount((prev) => prev + value);
  };

  const handleDelete = () => {
    setDeleteConfirmOpen(false);
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success('Đã xóa khách hàng');
        router.push('/');
      },
      onError: () => {
        toast.error('Không thể xóa, vui lòng thử lại');
      },
    });
  };

  if (isLoading) {
    return (
      <p className="text-center text-[var(--color-ai-secondary)] text-sm py-12">
        Đang tải...
      </p>
    );
  }

  if (error || !customer) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 font-medium text-sm">Không tìm thấy khách hàng</p>
        <button
          onClick={() => router.push('/')}
          className="text-[var(--color-ai-tertiary)] text-sm mt-4 underline"
        >
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  const remainingCount = transactions.length - visibleCount;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header with Back button */}
      <button
        onClick={() => router.push(customer?.canteen_id ? `/canteen/${customer.canteen_id}` : '/')}
        className="flex items-center gap-2 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-colors mb-6"
      >
        <ArrowLeft size={20} strokeWidth={1.5} />
        <span className="text-sm font-medium">Quay lại</span>
      </button>

      {/* Desktop 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6 lg:gap-8">
        {/* Left: Info + Balance */}
        <div>
          {/* Customer Info */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-h1 text-[var(--color-ai-primary)]">{customer.full_name}</h2>
              <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] mt-1 uppercase tracking-wider">
                {customer.unit}
              </p>
              {customer.phone && (
                <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] mt-0.5">
                  {customer.phone}
                </p>
              )}
            </div>
            <button
              onClick={() => router.push(`/customer/${id}/edit`)}
              className="p-2 rounded-md text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] hover:bg-slate-100 transition-colors"
            >
              <Pencil size={18} strokeWidth={1.5} />
            </button>
          </div>

          {/* Balance */}
          <Card className="mb-6 text-center">
            <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-2">
              Tổng nợ hiện tại
            </p>
            <p
              className={`text-display leading-none ${
                customer.balance > 0 ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'
              }`}
            >
              {formatCurrency(customer.balance)}
            </p>
          </Card>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-8 lg:mb-0">
            <Button
              variant="outline"
              className="min-h-[56px] text-base font-medium gap-2"
              onClick={() => openSheet('debt')}
            >
              <TrendingDown size={20} strokeWidth={1.5} />
              GHI NỢ
            </Button>
            <Button
              variant="primary"
              className="min-h-[56px] text-base font-medium gap-2"
              onClick={() => openSheet('payment')}
            >
              <TrendingUp size={20} strokeWidth={1.5} />
              THANH TOÁN
            </Button>
          </div>
        </div>

        {/* Right: Transactions */}
        <div>
        <h3 className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-3">
          Lịch sử giao dịch ({transactions.length})
        </h3>

        {transactions.length === 0 ? (
          <p className="text-sm text-[var(--color-ai-secondary)] py-8 text-center">
            Chưa có giao dịch nào
          </p>
        ) : (
          <div className="space-y-2">
            {transactions.slice(0, visibleCount).map((tx) => (
              <div
                key={tx.id}
                className="flex justify-between items-center py-3 px-4 bg-[var(--color-ai-surface)] rounded-md border border-[var(--color-ai-secondary)]/10"
              >
                <div className="flex-1 min-w-0 mr-4">
                  <p className="text-sm font-medium text-[var(--color-ai-primary)]">
                    {tx.type === 'debt' ? 'Ghi nợ' : 'Thanh toán'}
                  </p>
                  {tx.note && (
                    <p className="text-[0.72rem] text-[var(--color-ai-secondary)] truncate mt-0.5">
                      {tx.note}
                    </p>
                  )}
                  <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)]/60 mt-0.5">
                    {formatDate(tx.created_at)}
                  </p>
                </div>
                <p
                  className={`text-sm font-medium tabular-nums shrink-0 ${
                    tx.type === 'debt' ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'
                  }`}
                >
                  {tx.type === 'debt' ? '+' : '-'}{formatCurrency(tx.amount)}
                </p>
              </div>
            ))}

            {remainingCount > 0 && (
              <button
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="w-full text-center text-sm text-[var(--color-ai-tertiary)] font-medium py-3 hover:underline"
              >
                Xem thêm ({remainingCount} giao dịch)
              </button>
            )}
            {remainingCount <= 0 && transactions.length > 0 && (
              <p className="text-center text-[0.72rem] text-[var(--color-ai-secondary)] py-2">
                Đã hiển thị tất cả giao dịch
              </p>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Delete Customer */}
      <div className="mt-12 pt-6 border-t border-[var(--color-ai-secondary)]/10">
        <button
          onClick={() => setDeleteConfirmOpen(true)}
          disabled={deleteMutation.isPending}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 mx-auto"
        >
          <Trash2 size={16} strokeWidth={1.5} />
          {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa khách hàng này'}
        </button>
      </div>

      {/* Bottom Sheet for amount entry */}
      <BottomSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={sheetType === 'debt' ? 'Ghi nợ' : 'Thanh toán'}
      >
        <div className="space-y-4">
          <Input
            label="Số tiền (VNĐ)"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={amount > 0 ? amount.toLocaleString('vi-VN') : ''}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, '');
              setAmount(raw ? parseInt(raw, 10) : 0);
            }}
            autoFocus
          />

          <div>
            <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-2">
              Cộng nhanh
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((value) => (
                <button
                  key={value}
                  onClick={() => addQuickAmount(value)}
                  className="px-3 py-2 text-sm font-medium rounded-md border border-[var(--color-ai-secondary)]/30 text-[var(--color-ai-primary)] hover:border-[var(--color-ai-tertiary)] hover:text-[var(--color-ai-tertiary)] transition-colors active:bg-slate-50"
                >
                  +{(value / 1000)}k
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Ghi chú (tuỳ chọn)"
            type="text"
            placeholder="Trà đá, thuốc lá..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          {amount > 0 && (
            <div className="text-center py-2">
              <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase">Tổng cộng</p>
              <p className="text-2xl font-medium text-[var(--color-ai-primary)]">
                {formatCurrency(amount)}
              </p>
            </div>
          )}

          <Button
            variant={sheetType === 'payment' ? 'primary' : 'secondary'}
            className="w-full min-h-[56px] text-base font-medium"
            onClick={handleSubmitRequest}
            disabled={mutation.isPending || amount <= 0}
          >
            {mutation.isPending
              ? 'Đang xử lý...'
              : sheetType === 'debt'
                ? 'XÁC NHẬN GHI NỢ'
                : 'XÁC NHẬN THANH TOÁN'}
          </Button>
        </div>
      </BottomSheet>

      {/* Confirm Dialog for transaction */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title={sheetType === 'debt' ? 'Xác nhận ghi nợ' : 'Xác nhận thanh toán'}
        message={`${sheetType === 'debt' ? 'Ghi nợ' : 'Thanh toán'} ${formatCurrency(amount)} cho ${customer.full_name}?${note ? `\nGhi chú: ${note}` : ''}`}
        confirmLabel={sheetType === 'debt' ? 'GHI NỢ' : 'THANH TOÁN'}
        cancelLabel="HỦY"
        onConfirm={handleConfirmedSubmit}
        onCancel={() => setConfirmOpen(false)}
      />

      {/* Confirm Dialog for delete */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Xóa khách hàng"
        message={`Bạn có chắc chắn muốn xóa "${customer.full_name}"?\n\nThao tác này sẽ xóa toàn bộ lịch sử giao dịch và KHÔNG thể hoàn tác.`}
        confirmLabel="XÓA"
        cancelLabel="HỦY"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
}
