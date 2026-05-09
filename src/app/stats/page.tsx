"use client";

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDebtSummary } from '@/hooks/useDebtSummary';
import { useCanteens } from '@/hooks/useCanteens';
import { formatCurrency } from '@/utils/format';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';

export default function StatsPage() {
  const router = useRouter();
  const { data: customers } = useDebtSummary();
  const { data: canteens } = useCanteens();
  const [copied, setCopied] = useState(false);

  const totalDebt = customers?.reduce((sum, c) => sum + c.total_debt, 0) ?? 0;
  const totalCustomers = customers?.length ?? 0;

  // Group by canteen → unit
  const canteenGroups = (canteens ?? []).map((canteen) => {
    const canteenCustomers = customers?.filter((c) => c.canteen_id === canteen.id) ?? [];
    const unitMap = new Map<string, { count: number; debt: number }>();
    canteenCustomers.forEach((c) => {
      const existing = unitMap.get(c.unit) || { count: 0, debt: 0 };
      existing.count++;
      existing.debt += c.total_debt;
      unitMap.set(c.unit, existing);
    });
    return {
      name: canteen.name,
      totalDebt: canteenCustomers.reduce((sum, c) => sum + c.total_debt, 0),
      customerCount: canteenCustomers.length,
      units: [...unitMap.entries()].sort((a, b) => b[1].debt - a[1].debt),
    };
  });

  const handleCopy = () => {
    if (!customers) return;

    const lines = [
      `SỔ NỢ CĂN TIN — ${new Date().toLocaleDateString('vi-VN')}`,
      `Tổng nợ: ${formatCurrency(totalDebt)}`,
      `Số khách: ${totalCustomers}`,
      '',
    ];

    canteenGroups.forEach((group) => {
      lines.push(`═══ ${group.name.toUpperCase()} ═══`);
      lines.push(`Tổng: ${formatCurrency(group.totalDebt)} (${group.customerCount} khách)`);
      lines.push('');

      const canteenCustomers = customers.filter((c) => c.canteen_id && canteens?.find((ct) => ct.name === group.name)?.id === c.canteen_id);
      let currentUnit = '';
      const sorted = [...canteenCustomers].sort((a, b) => {
        if (a.unit !== b.unit) return a.unit.localeCompare(b.unit);
        return b.total_debt - a.total_debt;
      });

      sorted.forEach((c) => {
        if (c.unit !== currentUnit) {
          if (currentUnit) lines.push('');
          lines.push(`  [${c.unit}]`);
          currentUnit = c.unit;
        }
        lines.push(`    ${c.full_name}: ${formatCurrency(c.total_debt)}`);
      });
      lines.push('');
    });

    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div>
      <button
        onClick={() => router.push('/')}
        className="flex items-center gap-2 text-[var(--color-ai-secondary)] hover:text-[var(--color-ai-primary)] transition-colors mb-6"
      >
        <ArrowLeft size={20} strokeWidth={1.5} />
        <span className="text-sm font-medium">Quay lại</span>
      </button>

      <div className="mb-6">
        <h2 className="text-h1 text-[var(--color-ai-primary)]">Thống kê</h2>
        <p className="text-sm text-[var(--color-ai-secondary)] mt-1">
          Tổng hợp nợ theo căn tin & đơn vị
        </p>
      </div>

      {/* Summary + Copy — side by side on desktop */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <Card className="text-center flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-1">
                Tổng nợ
              </p>
              <p className="text-2xl font-medium text-red-600">
                {formatCurrency(totalDebt)}
              </p>
            </div>
            <div>
              <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider mb-1">
                Số khách
              </p>
              <p className="text-2xl font-medium text-[var(--color-ai-primary)]">
                {totalCustomers}
              </p>
            </div>
          </div>
        </Card>
        <div className="lg:flex lg:items-center">
          <Button
            variant="outline"
            className="w-full min-h-[48px] gap-2"
            onClick={handleCopy}
          >
            {copied ? <Check size={18} strokeWidth={1.5} /> : <Copy size={18} strokeWidth={1.5} />}
            {copied ? 'ĐÃ COPY VÀO CLIPBOARD' : 'COPY DANH SÁCH NỢ'}
          </Button>
        </div>
      </div>

      {/* Canteen breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4">
        {canteenGroups.map((group) => (
          <div key={group.name}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-mono text-[0.72rem] text-[var(--color-ai-tertiary)] uppercase tracking-wider font-medium">
                {group.name}
              </h3>
              <span className="text-sm font-medium tabular-nums text-red-600">
                {formatCurrency(group.totalDebt)}
              </span>
            </div>

            <div className="space-y-1.5">
              {group.units.map(([unit, stats]) => (
                <div
                  key={unit}
                  className="flex justify-between items-center py-2.5 px-4 bg-[var(--color-ai-surface)] rounded-md border border-[var(--color-ai-secondary)]/10"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ai-primary)]">
                      {unit}
                    </p>
                    <p className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)]">
                      {stats.count} khách hàng
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums text-red-600">
                    {formatCurrency(stats.debt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {canteenGroups.length === 0 && (
          <p className="text-sm text-[var(--color-ai-secondary)] py-8 text-center">
            Chưa có dữ liệu
          </p>
        )}
      </div>
    </div>
  );
}
