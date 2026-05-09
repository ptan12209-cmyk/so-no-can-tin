"use client";

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCreateCustomer } from '@/hooks/useCustomerMutation';
import { useCanteens } from '@/hooks/useCanteens';
import { ArrowLeft, UserPlus } from 'lucide-react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Card from '@/components/Card';
import toast from 'react-hot-toast';

function AddCustomerForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCanteen = searchParams.get('canteen');

  const { data: canteens } = useCanteens();
  const mutation = useCreateCustomer();

  const [fullName, setFullName] = useState('');
  const [unit, setUnit] = useState('');
  const [phone, setPhone] = useState('');
  const [canteenId, setCanteenId] = useState(preselectedCanteen || '');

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
    if (!canteenId) {
      toast.error('Vui lòng chọn căn tin');
      return;
    }

    mutation.mutate(
      {
        full_name: trimmedName,
        unit: trimmedUnit,
        phone: phone.trim() || undefined,
        canteen_id: canteenId,
      },
      {
        onSuccess: () => {
          toast.success('Đã thêm khách hàng mới');
          if (canteenId) {
            router.push(`/canteen/${canteenId}`);
          } else {
            router.push('/');
          }
        },
        onError: () => {
          toast.error('Có lỗi xảy ra, vui lòng thử lại');
        },
      }
    );
  };

  return (
    <div>
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-colors mb-6"
      >
        <ArrowLeft size={20} strokeWidth={1.5} />
        <span className="text-sm font-medium">Quay lại</span>
      </button>

      {/* Title */}
      <div className="mb-6">
        <h2 className="text-h1 text-[var(--color-ai-primary)]">Thêm khách hàng</h2>
        <p className="text-sm text-[var(--color-ai-secondary)] mt-1">
          Điền thông tin khách hàng mới bên dưới
        </p>
      </div>

      {/* Form */}
      <Card>
        <div className="space-y-4">
          {/* Canteen selector */}
          <div>
            <label className="block font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-2">
              Căn tin *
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
              {(canteens ?? []).length === 0 && (
                <p className="text-sm text-[var(--color-ai-secondary)]">
                  Chưa có căn tin. Vui lòng tạo căn tin trước.
                </p>
              )}
            </div>
          </div>

          <Input
            label="Họ và tên *"
            type="text"
            placeholder="Nguyễn Văn A"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoFocus
          />

          <Input
            label="Đơn vị *"
            type="text"
            placeholder="Đại đội 1, Tiểu đoàn 3..."
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />

          <Input
            label="Số điện thoại (tuỳ chọn)"
            type="tel"
            inputMode="tel"
            placeholder="0912 345 678"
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
              <UserPlus size={20} strokeWidth={1.5} />
              {mutation.isPending ? 'Đang thêm...' : 'THÊM KHÁCH HÀNG'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function AddCustomerPage() {
  return (
    <Suspense fallback={<p className="text-center text-[var(--color-ai-secondary)] text-sm py-12">Đang tải...</p>}>
      <AddCustomerForm />
    </Suspense>
  );
}
