"use client";

export const dynamic = 'force-dynamic';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useCanteens, useDeleteCanteen } from '@/hooks/useCanteens';
import { useDebtSummary } from '@/hooks/useDebtSummary';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import {
  ArrowLeft, ChevronRight, ChevronDown, UserPlus,
  Users, Trash2, RefreshCw, BarChart3
} from 'lucide-react';
import Button from '@/components/Button';
import Card from '@/components/Card';
import SearchBar from '@/components/SearchBar';
import ConfirmDialog from '@/components/ConfirmDialog';
import toast from 'react-hot-toast';

export default function CanteenDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const isUnassigned = id === 'unassigned';

  const { data: canteens } = useCanteens();
  const { data: allCustomers, refetch, isFetching } = useDebtSummary();
  const deleteMutation = useDeleteCanteen();

  const [search, setSearch] = useState('');
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const canteen = isUnassigned ? null : canteens?.find((c) => c.id === id);
  const canteenName = isUnassigned ? 'Chưa phân loại' : canteen?.name ?? 'Đang tải...';

  // Filter customers for this canteen
  const customers = (allCustomers ?? []).filter((c) =>
    isUnassigned ? !c.canteen_id : c.canteen_id === id
  );

  // Search filter
  const filtered = customers.filter((c) =>
    c.full_name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  // Group by unit
  const unitGroups = new Map<string, typeof filtered>();
  filtered.forEach((c) => {
    const unit = c.unit || 'Không rõ đơn vị';
    if (!unitGroups.has(unit)) unitGroups.set(unit, []);
    unitGroups.get(unit)!.push(c);
  });

  // Sort units by total debt desc
  const sortedUnits = [...unitGroups.entries()].sort(
    (a, b) => {
      const debtA = a[1].reduce((sum, c) => sum + c.total_debt, 0);
      const debtB = b[1].reduce((sum, c) => sum + c.total_debt, 0);
      return debtB - debtA;
    }
  );

  const totalDebt = customers.reduce((sum, c) => sum + c.total_debt, 0);

  const toggleUnit = (unit: string) => {
    setExpandedUnits((prev) => {
      const next = new Set(prev);
      if (next.has(unit)) next.delete(unit);
      else next.add(unit);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedUnits(new Set(sortedUnits.map(([unit]) => unit)));
  };

  const collapseAll = () => {
    setExpandedUnits(new Set());
  };

  const handleDelete = () => {
    setDeleteConfirm(false);
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success('Đã xóa căn tin');
        router.push('/');
      },
      onError: () => {
        toast.error('Không thể xóa (còn khách hàng trong căn tin)');
      },
    });
  };

  return (
    <div>
      {/* Back */}
      <button
        onClick={() => router.push('/')}
        className="flex items-center gap-2 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-colors mb-6"
      >
        <ArrowLeft size={20} strokeWidth={1.5} />
        <span className="text-sm font-medium">Tất cả căn tin</span>
      </button>

      {/* Canteen Header + Debt — Side by side on desktop */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-h1 text-[var(--color-ai-primary)]">{canteenName}</h2>
          <div className="flex items-center gap-3 mt-2">
            <span className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider">
              {customers.length} khách hàng • {sortedUnits.length} đơn vị
            </span>
          </div>
        </div>
        <Card className="text-center lg:text-right lg:min-w-[200px]">
          <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-2">
            Tổng nợ căn tin
          </p>
          <p className={`text-display leading-none ${totalDebt > 0 ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'}`}>
            {formatCurrency(totalDebt)}
          </p>
        </Card>
      </div>

      {/* Actions + Search — side by side on desktop */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="flex gap-2">
          {!isUnassigned && (
            <Button
              variant="primary"
              className="flex-1 lg:flex-none min-h-[48px] text-sm font-medium gap-2"
              onClick={() => router.push(`/add?canteen=${id}`)}
            >
              <UserPlus size={18} strokeWidth={1.5} />
              THÊM KH
            </Button>
          )}
          <Button
            variant="outline"
            className="min-h-[48px] text-sm font-medium gap-2"
            onClick={() => router.push('/stats')}
          >
            <BarChart3 size={18} strokeWidth={1.5} />
          </Button>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className={`flex items-center justify-center w-12 min-h-[48px] rounded-md border border-[var(--color-ai-secondary)]/30 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-all ${
              isFetching ? 'animate-spin' : ''
            }`}
          >
            <RefreshCw size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 lg:max-w-sm">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo tên khách hàng..."
          />
        </div>
      </div>



      {/* Expand/Collapse controls */}
      {sortedUnits.length > 1 && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={expandAll}
            className="text-[0.72rem] font-mono text-[var(--color-ai-tertiary)] uppercase tracking-wider hover:underline"
          >
            Mở tất cả
          </button>
          <span className="text-[var(--color-ai-secondary)]/30">|</span>
          <button
            onClick={collapseAll}
            className="text-[0.72rem] font-mono text-[var(--color-ai-secondary)] uppercase tracking-wider hover:underline"
          >
            Thu gọn
          </button>
        </div>
      )}

      {/* Unit Tree — 2 columns on large screens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-4">
        {sortedUnits.map(([unit, unitCustomers]) => {
          const isExpanded = expandedUnits.has(unit);
          const unitDebt = unitCustomers.reduce((sum, c) => sum + c.total_debt, 0);

          return (
            <div key={unit}>
              {/* Unit Header */}
              <button
                onClick={() => toggleUnit(unit)}
                className="w-full flex justify-between items-center py-3 px-4 bg-[var(--color-ai-surface)] rounded-lg border border-[var(--color-ai-secondary)]/10 hover:border-[var(--color-ai-tertiary)]/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {isExpanded ? (
                    <ChevronDown size={18} strokeWidth={1.5} className="text-[var(--color-ai-tertiary)]" />
                  ) : (
                    <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--color-ai-secondary)]" />
                  )}
                  <div className="flex items-center gap-2">
                    <Users size={16} strokeWidth={1.5} className="text-[var(--color-ai-secondary)]" />
                    <span className="text-sm font-medium text-[var(--color-ai-primary)]">{unit}</span>
                  </div>
                  <span className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)]">
                    ({unitCustomers.length})
                  </span>
                </div>
                <span className={`text-sm font-medium tabular-nums ${unitDebt > 0 ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'}`}>
                  {formatCurrency(unitDebt)}
                </span>
              </button>

              {/* Customer List (expanded) */}
              {isExpanded && (
                <div className="ml-6 mt-1 space-y-1 border-l-2 border-[var(--color-ai-secondary)]/10 pl-4">
                  {unitCustomers
                    .sort((a, b) => b.total_debt - a.total_debt)
                    .map((customer) => (
                      <button
                        key={customer.customer_id}
                        onClick={() => router.push(`/customer/${customer.customer_id}`)}
                        className="w-full flex justify-between items-center py-2.5 px-3 rounded-md hover:bg-slate-50 active:bg-slate-100 transition-colors text-left"
                      >
                        <div className="flex-1 min-w-0 mr-3">
                          <p className="text-sm font-medium text-[var(--color-ai-primary)] truncate">
                            {customer.full_name}
                          </p>
                          {customer.last_transaction_at && (
                            <p className="font-mono text-[0.66rem] text-[var(--color-ai-secondary)]/60 mt-0.5">
                              {formatRelativeTime(customer.last_transaction_at)}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-sm font-medium tabular-nums ${
                              customer.total_debt > 0 ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'
                            }`}
                          >
                            {formatCurrency(customer.total_debt)}
                          </span>
                          <ChevronRight size={14} className="text-[var(--color-ai-secondary)]/30" />
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>
          );
        })}

        {sortedUnits.length === 0 && (
          <div className="flex flex-col items-center py-16 text-[var(--color-ai-secondary)]">
            <Users size={56} strokeWidth={1} className="opacity-40" />
            <p className="text-sm font-medium mt-4">
              {search ? 'Không tìm thấy khách hàng' : 'Chưa có khách hàng nào'}
            </p>
            {!search && !isUnassigned && (
              <p className="text-[0.72rem] mt-2 text-center">
                Bấm <span className="text-[var(--color-ai-tertiary)] font-medium">THÊM KH</span> để thêm khách hàng vào căn tin này
              </p>
            )}
          </div>
        )}
      </div>

      {/* Delete Canteen (only for real canteens) */}
      {!isUnassigned && (
        <div className="mt-8 pt-6 border-t border-[var(--color-ai-secondary)]/10">
          <button
            onClick={() => setDeleteConfirm(true)}
            disabled={deleteMutation.isPending}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 mx-auto"
          >
            <Trash2 size={16} strokeWidth={1.5} />
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa căn tin này'}
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteConfirm}
        title="Xóa căn tin"
        message={`Bạn có chắc chắn muốn xóa căn tin "${canteenName}"?\n\nLưu ý: Chỉ xóa được khi căn tin không còn khách hàng nào.`}
        confirmLabel="XÓA"
        cancelLabel="HỦY"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
      />
    </div>
  );
}
