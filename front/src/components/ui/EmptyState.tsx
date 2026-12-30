import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[#3E4450] bg-[#1A1C21]/80 px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center bg-[#252830] border border-[#3A404B] text-[#B4B9C2]">
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold text-[#F4F4F5]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#8B929E]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
