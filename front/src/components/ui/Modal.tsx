import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="absolute inset-0 bg-[#1C1B18]/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidthClass} max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#E6E1D6] shadow-[0_24px_64px_-20px_rgba(28,27,24,0.28)] animate-modal-in overflow-hidden`}
      >
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#EFEAE0]">
          <div>
            <h2
              id="modal-title"
              className="font-display text-xl font-medium text-[#1C1B18] tracking-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[#6B665B]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-[#7A7468] hover:text-[#1C1B18] hover:bg-[#F2EFE8] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
