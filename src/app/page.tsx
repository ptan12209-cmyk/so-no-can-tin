"use client";

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCanteens } from '@/hooks/useCanteens';
import { useCreateCanteen } from '@/hooks/useCanteens';
import { useDebtSummary } from '@/hooks/useDebtSummary';
import { formatCurrency } from '@/utils/format';
import { Store, ChevronRight, Plus, FolderOpen } from 'lucide-react';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Input from '@/components/Input';
import BottomSheet from '@/components/BottomSheet';
import { DashboardSkeleton } from '@/components/Skeleton';
import toast from 'react-hot-toast';

export default function Home() {
  const router = useRouter();
  const { data: canteens, isLoading: canteensLoading } = useCanteens();
  const { data: customers, isLoading: customersLoading } = useDebtSummary();
  const createMutation = useCreateCanteen();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const isLoading = canteensLoading || customersLoading;

  // Calculate stats per canteen
  const canteenStats = (canteens ?? []).map((canteen) => {
    const canteenCustomers = customers?.filter((c) => c.canteen_id === canteen.id) ?? [];
    const totalDebt = canteenCustomers.reduce((sum, c) => sum + c.total_debt, 0);
    const customerCount = canteenCustomers.length;
    return { ...canteen, totalDebt, customerCount };
  });

  // Customers without canteen
  const unassigned = customers?.filter((c) => !c.canteen_id) ?? [];
  const unassignedDebt = unassigned.reduce((sum, c) => sum + c.total_debt, 0);

  const totalDebt = customers?.reduce((sum, c) => sum + c.total_debt, 0) ?? 0;

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) {
      toast.error('Vui lòng nhập tên căn tin');
      return;
    }
    createMutation.mutate(trimmed, {
      onSuccess: () => {
        toast.success('Đã thêm căn tin mới');
        setSheetOpen(false);
        setNewName('');
      },
      onError: () => {
        toast.error('Tên căn tin đã tồn tại hoặc có lỗi');
      },
    });
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="max-w-2xl mx-auto lg:max-w-none">
      {/* Tổng nợ */}
      <div className="text-center mb-8 pt-4">
        <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] mb-2 uppercase tracking-wider">
          Tổng nợ tất cả căn tin
        </p>
        <p className="text-display text-[var(--color-ai-primary)] leading-none">
          {formatCurrency(totalDebt)}
        </p>
        <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] mt-2">
          {canteenStats.length} căn tin • {customers?.length ?? 0} khách hàng
        </p>
      </div>

      {/* Add Canteen Button */}
      <div className="mb-6 max-w-md mx-auto lg:max-w-xs lg:mx-0">
        <Button
          variant="primary"
          className="w-full min-h-[56px] text-base font-medium gap-2"
          onClick={() => setSheetOpen(true)}
        >
          <Plus size={20} strokeWidth={1.5} />
          THÊM CĂN TIN MỚI
        </Button>
      </div>

      {/* Canteen List */}
      <div className="pb-4">
        <h3 className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-3">
          Danh sách căn tin
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

        {canteenStats.map((canteen) => (
          <Card
            key={canteen.id}
            className="cursor-pointer hover:border-[var(--color-ai-tertiary)]/40 transition-colors active:bg-slate-50"
            onClick={() => router.push(`/canteen/${canteen.id}`)}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3 flex-1 min-w-0 mr-4">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-ai-tertiary)]/10 flex items-center justify-center shrink-0">
                  <Store size={20} strokeWidth={1.5} className="text-[var(--color-ai-tertiary)]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[1.05rem] font-medium text-[var(--color-ai-primary)] truncate">
                    {canteen.name}
                  </h3>
                  <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] mt-0.5">
                    {canteen.customerCount} khách hàng
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <p
                  className={`text-lg font-medium tabular-nums ${
                    canteen.totalDebt > 0 ? 'text-red-600' : 'text-[var(--color-ai-tertiary)]'
                  }`}
                >
                  {formatCurrency(canteen.totalDebt)}
                </p>
                <ChevronRight size={16} className="text-[var(--color-ai-secondary)]/40" />
              </div>
            </div>
          </Card>
        ))}

        {/* Unassigned customers */}
        {unassigned.length > 0 && (
          <Card
            className="cursor-pointer hover:border-amber-400/40 transition-colors active:bg-slate-50 border-amber-200"
            onClick={() => router.push('/canteen/unassigned')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3 flex-1 min-w-0 mr-4">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                  <FolderOpen size={20} strokeWidth={1.5} className="text-amber-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[1.05rem] font-medium text-[var(--color-ai-primary)] truncate">
                    Chưa phân loại
                  </h3>
                  <p className="font-mono text-[0.72rem] text-amber-600 mt-0.5">
                    {unassigned.length} khách hàng chưa gán căn tin
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <p className="text-lg font-medium tabular-nums text-red-600">
                  {formatCurrency(unassignedDebt)}
                </p>
                <ChevronRight size={16} className="text-[var(--color-ai-secondary)]/40" />
              </div>
            </div>
          </Card>
        )}

        {canteenStats.length === 0 && unassigned.length === 0 && (
          <div className="flex flex-col items-center py-16 text-[var(--color-ai-secondary)] col-span-full">
            <Store size={56} strokeWidth={1} className="opacity-40" />
            <p className="text-sm font-medium mt-4">Chưa có căn tin nào</p>
            <p className="text-[0.72rem] mt-2 text-center">
              Bấm nút <span className="text-[var(--color-ai-tertiary)] font-medium">THÊM CĂN TIN MỚI</span> để bắt đầu
            </p>
          </div>
        )}
        </div>
      </div>

      {/* Bottom Sheet — Add Canteen */}
      <BottomSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Thêm căn tin"
      >
        <div className="space-y-4">
          <Input
            label="Tên căn tin"
            type="text"
            placeholder="VD: Trường Bắn, D14..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <Button
            variant="primary"
            className="w-full min-h-[56px] text-base font-medium"
            onClick={handleCreate}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Đang thêm...' : 'XÁC NHẬN'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
