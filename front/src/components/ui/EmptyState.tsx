import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D1C2] bg-[#FAF8F4] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-[#E6E1D6] text-[#6B665B] shadow-sm">
        {icon}
      </div>
      <h3 className="font-display text-lg font-medium text-[#1C1B18]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#6B665B]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
