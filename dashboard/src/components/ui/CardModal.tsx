import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const DURATION_MS = 200;

interface CardModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Optional max width for the panel (default max-w-lg) */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export function CardModal({ open, onClose, children, maxWidth = 'lg' }: CardModalProps) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const t = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(t);
    }
    setVisible(false);
    const id = setTimeout(() => setMounted(false), DURATION_MS);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handle = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handle);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handle);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const maxWidthClass =
    maxWidth === 'sm'
      ? 'max-w-sm'
      : maxWidth === 'md'
        ? 'max-w-md'
        : maxWidth === 'xl'
          ? 'max-w-xl'
          : maxWidth === '2xl'
            ? 'max-w-2xl'
            : 'max-w-lg';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="card-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Close"
      />
      {/* Panel - zoom in */}
      <div
        className={`relative w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xl transition-all duration-200 sm:rounded-2xl sm:p-6 ${
          visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline focus:ring-2 focus:ring-indigo-500 sm:right-4 sm:top-4"
          aria-label="Close"
        >
          <X size={20} />
        </button>
        <div className="pr-7 sm:pr-8">{children}</div>
      </div>
    </div>
  );
}
