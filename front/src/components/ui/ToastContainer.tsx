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
            <CheckCircle2 className="h-4 w-4 text-[#A9D6B9] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="h-4 w-4 text-[#D89999] shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-[#D4D4D8] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-toast-in flex items-center gap-2.5 bg-[#1F2127] border border-[#3E4450] px-4 py-3 text-xs font-medium text-[#F4F4F5] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.8)]"
          >
            {icon}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Descartar aviso"
              className="p-0.5 text-[#8B929E] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
