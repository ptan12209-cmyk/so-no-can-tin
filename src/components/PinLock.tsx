"use client";

import { useState, useEffect } from 'react';
import { usePinStore } from '@/store/usePinStore';
import { Delete } from 'lucide-react';

export default function PinLock() {
  const { isLocked, unlock, verifyPin } = usePinStore();
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [hasPin, setHasPin] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHasPin(!!localStorage.getItem('cantin-pin'));
    }
  }, []);

  if (!isLocked) return null;

  const handleDigit = (digit: string) => {
    if (input.length >= 4) return;
    const newInput = input + digit;
    setInput(newInput);
    setError(false);

    if (newInput.length === 4) {
      const ok = verifyPin(newInput);
      if (ok) {
        unlock();
      } else {
        setError(true);
        setTimeout(() => {
          setInput('');
          setError(false);
        }, 600);
      }
    }
  };

  const handleDelete = () => {
    setInput((prev) => prev.slice(0, -1));
    setError(false);
  };

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="fixed inset-0 z-[100] bg-[var(--color-ai-neutral)] flex flex-col items-center justify-center">
      <div className="w-full max-w-xs px-4">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-xl font-medium text-[var(--color-ai-primary)] mb-2">
            Sổ Nợ Căn Tin
          </h1>
          <p className="text-sm text-[var(--color-ai-secondary)]">
            {hasPin ? 'Nhập mã PIN để mở khóa' : 'Tạo mã PIN 4 chữ số'}
          </p>
        </div>

        {/* PIN dots */}
        <div className="flex justify-center gap-4 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                error
                  ? 'border-red-500 bg-red-500'
                  : i < input.length
                    ? 'border-[var(--color-ai-tertiary)] bg-[var(--color-ai-tertiary)]'
                    : 'border-[var(--color-ai-secondary)]/30'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-center text-red-500 text-sm mb-4">Mã PIN không đúng</p>
        )}

        {/* Number pad */}
        <div className="grid grid-cols-3 gap-3">
          {digits.map((d, i) => {
            if (d === '') return <div key={i} />;
            if (d === 'del') {
              return (
                <button
                  key={i}
                  onClick={handleDelete}
                  className="flex items-center justify-center h-16 rounded-lg text-[var(--color-ai-secondary)] hover:bg-slate-100 active:bg-slate-200 transition-colors"
                >
                  <Delete size={24} strokeWidth={1.5} />
                </button>
              );
            }
            return (
              <button
                key={i}
                onClick={() => handleDigit(d)}
                className="flex items-center justify-center h-16 rounded-lg text-2xl font-medium text-[var(--color-ai-primary)] hover:bg-slate-100 active:bg-slate-200 transition-colors"
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
