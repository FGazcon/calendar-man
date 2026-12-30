import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import type { ToastMessage } from '../../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-[#2F6F4E] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="h-4 w-4 text-[#A6791F] shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-[#3B5387] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-toast-in flex items-center gap-2.5 rounded-xl bg-white border border-[#E6E1D6] px-4 py-3 text-sm font-medium text-[#1C1B18] shadow-[0_12px_32px_-12px_rgba(28,27,24,0.22)]"
          >
            {icon}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Descartar aviso"
              className="rounded p-0.5 text-[#868074] hover:text-[#1C1B18] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
