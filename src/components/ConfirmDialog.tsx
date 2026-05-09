"use client";

import Button from '@/components/Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--color-ai-primary)]/40" onClick={onCancel} />
      <div className="relative bg-[var(--color-ai-surface)] rounded-lg p-6 w-full max-w-sm shadow-lg animate-slide-up">
        <h3 className="text-lg font-medium text-[var(--color-ai-primary)] mb-2">{title}</h3>
        <p className="text-sm text-[var(--color-ai-secondary)] mb-6 whitespace-pre-line">{message}</p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onCancel} className="min-h-[48px]">
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'secondary' : 'primary'}
            onClick={onConfirm}
            className={`min-h-[48px] ${variant === 'danger' ? 'bg-red-500 hover:bg-red-600' : ''}`}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
