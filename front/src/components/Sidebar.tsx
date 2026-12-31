import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Target,
  Compass,
  Repeat,
  Download,
  RotateCcw,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onExportBackup: () => void;
  onResetDemo: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  code: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Resumen', code: '01', icon: LayoutDashboard },
  { id: 'commitments', label: 'Compromisos', code: '02', icon: Target },
  { id: 'interests', label: 'Intereses', code: '03', icon: Compass },
  { id: 'habits', label: 'Hábitos', code: '04', icon: Repeat },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  onExportBackup,
  onResetDemo,
}: SidebarProps) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleHoverOpen = () => {
    clearCloseTimer();
    setOpen(true);
  };

  const handleHoverClose = () => {
    if (pinned) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 200);
  };

  const handleTogglePin = () => {
    clearCloseTimer();
    if (open && pinned) {
      setPinned(false);
      setOpen(false);
    } else {
      setPinned(true);
      setOpen(true);
    }
  };

  const closeAll = () => {
    clearCloseTimer();
    setPinned(false);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const currentItem = NAV_ITEMS.find((item) => item.id === activeSection);

  return (
    <>
      {/* Disparador Swiss flotante en esquina superior izquierda */}
      <div
        className="fixed top-4 left-4 z-40"
        onMouseEnter={handleHoverOpen}
        onMouseLeave={handleHoverClose}
      >
        <button
          type="button"
          onClick={handleTogglePin}
          aria-expanded={open}
          aria-label="Abrir menú de navegación"
          className={`inline-flex items-center gap-3 bg-[#1C1E23]/95 backdrop-blur-md border px-2.5 py-2 text-xs font-medium transition-all duration-200 cursor-pointer active:scale-[0.97] ${
            open
              ? 'border-[#F2F2F0]/45 text-[#F2F2F0]'
              : 'border-[#353A44] text-[#D4D4D8] hover:border-[#585F6E] hover:text-white'
          }`}
        >
          <span className="flex h-6 w-6 items-center justify-center bg-[#F2F2F0] text-[#141518] transition-transform duration-200">
            {open && pinned ? (
              <X className="h-3.5 w-3.5" />
            ) : (
              <Menu className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="font-mono text-[10px] text-[#8B929E] tabular-nums">
            {currentItem?.code}
          </span>
          <span className="font-display text-xs font-semibold uppercase tracking-[0.06em] pr-1">
            {currentItem?.label ?? 'Menú'}
          </span>
        </button>
      </div>

      {/* Zona sensible sutil en el borde izquierdo para abrir por hover en desktop */}
      <div
        aria-hidden="true"
        className="hidden lg:block fixed top-0 left-0 bottom-0 w-3 z-30"
        onMouseEnter={handleHoverOpen}
      />

      {/* Backdrop suave con transición */}
      <div
        onClick={closeAll}
        className={`fixed inset-0 z-40 bg-[#0B0C0E]/50 backdrop-blur-[2px] transition-opacity duration-250 ${
          open && pinned ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Modal flotante siempre montado para transiciones de apertura y cierre fluidas */}
      <nav
        aria-label="Navegación principal"
        aria-hidden={!open}
        onMouseEnter={handleHoverOpen}
        onMouseLeave={handleHoverClose}
        className={`fixed top-[60px] left-4 z-50 w-[276px] max-w-[calc(100vw-2rem)] bg-[#1A1C21]/98 backdrop-blur-xl border border-[#3A404B] shadow-[0_28px_72px_-16px_rgba(0,0,0,0.68)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top-left ${
          open
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 -translate-y-2 scale-[0.97] pointer-events-none'
        }`}
      >
        {/* Cabecera de marca Swiss */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#2F333B]">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 bg-[#F2F2F0]" />
            <span className="font-display text-base font-bold text-[#F2F2F0] tracking-[-0.03em]">
              Calendar Man
            </span>
          </div>
          <button
            type="button"
            onClick={closeAll}
            aria-label="Cerrar menú"
            className="p-1 text-[#8B929E] hover:bg-[#2B2F38] hover:text-[#F2F2F0] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Índice tipográfico */}
        <div className="divide-y divide-[#2B2F37]">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  closeAll();
                }}
                style={{ transitionDelay: open ? `${idx * 25}ms` : '0ms' }}
                className={`group w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#24272E] text-[#F2F2F0]'
                    : 'text-[#B4B9C2] hover:bg-[#21242A] hover:text-white'
                } ${open ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'}`}
              >
                <span
                  className={`font-mono text-[10px] tabular-nums w-5 ${
                    active ? 'text-[#8DC2A1] font-semibold' : 'text-[#6E7582]'
                  }`}
                >
                  {item.code}
                </span>
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    active ? 'text-[#F2F2F0]' : 'text-[#8B929E]'
                  }`}
                />
                <span
                  className={`flex-1 font-display text-sm tracking-[-0.015em] ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 transition-all duration-200 ${
                    active
                      ? 'text-[#8DC2A1] opacity-100'
                      : 'text-[#6E7582] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Pie minimalista */}
        <div className="px-4 py-2.5 border-t border-[#2F333B] bg-[#16181C] flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8B929E] flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#8DC2A1]" />
            Local
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onExportBackup();
                closeAll();
              }}
              title="Exportar respaldo JSON"
              className="p-1.5 text-[#8B929E] hover:bg-[#2B2F38] hover:text-[#F2F2F0] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                closeAll();
              }}
              title="Restaurar datos de ejemplo"
              className="p-1.5 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
