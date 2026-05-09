"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useCustomerDetail } from '@/hooks/useCustomerDetail';
import { useUpdateCustomer } from '@/hooks/useCustomerMutation';
import { useCanteens } from '@/hooks/useCanteens';
import { ArrowLeft, Save } from 'lucide-react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Card from '@/components/Card';
import toast from 'react-hot-toast';

export default function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { customer, isLoading } = useCustomerDetail(id);
  const { data: canteens } = useCanteens();
  const mutation = useUpdateCustomer();

  const [fullName, setFullName] = useState('');
  const [unit, setUnit] = useState('');
  const [phone, setPhone] = useState('');
  const [canteenId, setCanteenId] = useState('');

  useEffect(() => {
    if (customer) {
      setFullName(customer.full_name);
      setUnit(customer.unit);
      setPhone(customer.phone || '');
      setCanteenId(customer.canteen_id || '');
    }
  }, [customer]);

  const handleSubmit = () => {
    const trimmedName = fullName.trim();
    const trimmedUnit = unit.trim();

    if (!trimmedName) {
      toast.error('Vui lòng nhập họ tên');
      return;
    }
    if (!trimmedUnit) {
      toast.error('Vui lòng nhập đơn vị');
      return;
    }

    mutation.mutate(
      {
        id,
        full_name: trimmedName,
        unit: trimmedUnit,
        phone: phone.trim() || undefined,
        canteen_id: canteenId || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Đã cập nhật thông tin');
          router.push(`/customer/${id}`);
        },
        onError: () => {
          toast.error('Có lỗi xảy ra, vui lòng thử lại');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <p className="text-center text-[var(--color-ai-secondary)] text-sm py-12">
        Đang tải...
      </p>
    );
  }

  return (
    <div>
      <button
        onClick={() => router.push(`/customer/${id}`)}
        className="flex items-center gap-2 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-colors mb-6"
      >
        <ArrowLeft size={20} strokeWidth={1.5} />
        <span className="text-sm font-medium">Quay lại</span>
      </button>

      <div className="mb-6">
        <h2 className="text-h1 text-[var(--color-ai-primary)]">Sửa thông tin</h2>
        <p className="text-sm text-[var(--color-ai-secondary)] mt-1">
          Chỉnh sửa thông tin khách hàng
        </p>
      </div>

      <Card>
        <div className="space-y-4">
          {/* Canteen selector */}
          <div>
            <label className="block font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-2">
              Căn tin
            </label>
            <div className="flex flex-wrap gap-2">
              {(canteens ?? []).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCanteenId(c.id)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-md border transition-colors ${
                    canteenId === c.id
                      ? 'border-[var(--color-ai-tertiary)] text-[var(--color-ai-tertiary)] bg-[var(--color-ai-tertiary)]/5'
                      : 'border-[var(--color-ai-secondary)]/20 text-[var(--color-ai-primary)] hover:border-[var(--color-ai-secondary)]/40'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Họ và tên *"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoFocus
          />
          <Input
            label="Đơn vị *"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
          <Input
            label="Số điện thoại (tuỳ chọn)"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="pt-2">
            <Button
              variant="primary"
              className="w-full min-h-[56px] text-base font-medium gap-2"
              onClick={handleSubmit}
              disabled={mutation.isPending}
            >
              <Save size={20} strokeWidth={1.5} />
              {mutation.isPending ? 'Đang lưu...' : 'LƯU THAY ĐỔI'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
