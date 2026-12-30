import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Eliminar',
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center bg-[#2A1C1C] text-[#D89999] border border-[#573636]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-[#B4B9C2]">{description}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="border border-[#3A404B] bg-[#252830] px-4 py-2 text-xs font-medium text-[#D4D4D8] hover:border-[#545B6A] hover:text-white transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="bg-[#AC6161] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C47878] transition-colors cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
