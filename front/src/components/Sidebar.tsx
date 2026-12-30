import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Target,
  Compass,
  Repeat,
  CalendarDays,
  Download,
  RotateCcw,
  Menu,
  X,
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
    }, 180);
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
      {/* Botón flotante anguloso (hover en desktop, click/tap en móvil y desktop) */}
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
          className={`inline-flex items-center gap-2.5 bg-[#1C1E23]/95 backdrop-blur-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            open
              ? 'border-[#6E7582] text-[#F4F4F5]'
              : 'border-[#353A44] text-[#D4D4D8] hover:border-[#585F6E] hover:text-white'
          }`}
        >
          <span className="flex h-6 w-6 items-center justify-center bg-[#F4F4F5] text-[#141518]">
            {open && pinned ? (
              <X className="h-3.5 w-3.5" />
            ) : (
              <Menu className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] pr-1">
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

      {/* Backdrop cuando está fijado por click/tap */}
      {open && pinned && (
        <div
          className="fixed inset-0 z-40 bg-[#0B0C0E]/50 backdrop-blur-[2px] transition-opacity"
          onClick={closeAll}
        />
      )}

      {/* Modal / panel flotante oscuro anguloso */}
      {open && (
        <nav
          aria-label="Navegación principal"
          onMouseEnter={handleHoverOpen}
          onMouseLeave={handleHoverClose}
          className="fixed top-[58px] left-4 z-50 w-[256px] max-w-[calc(100vw-2rem)] bg-[#1A1C21]/98 backdrop-blur-xl border border-[#3E4450] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] animate-modal-in"
        >
          {/* Marca */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#2F333B]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center bg-[#F4F4F5] text-[#141518]">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold text-[#F4F4F5] tracking-tight">
                Calendar Man
              </span>
            </div>
            <button
              type="button"
              onClick={closeAll}
              aria-label="Cerrar menú"
              className="p-1 text-[#8B929E] hover:bg-[#2B2F38] hover:text-[#F4F4F5] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Enlaces */}
          <div className="p-2 space-y-0.5">
            {NAV_ITEMS.map((item) => {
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
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors cursor-pointer border-l-2 ${
                    active
                      ? 'bg-[#272B34] border-[#E4E4E7] text-[#F4F4F5] font-medium'
                      : 'border-transparent text-[#B4B9C2] hover:bg-[#24272E] hover:text-[#F4F4F5]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#F4F4F5]' : 'text-[#8B929E]'
                    }`}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                  <span className="font-mono text-[10px] text-[#6E7582]">{item.code}</span>
                </button>
              );
            })}
          </div>

          {/* Acciones mínimas de datos */}
          <div className="px-4 py-2.5 border-t border-[#2F333B] bg-[#16181C] flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8B929E] flex items-center gap-1.5">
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
                className="p-1.5 text-[#8B929E] hover:bg-[#2B2F38] hover:text-[#F4F4F5] transition-colors cursor-pointer"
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
      )}
    </>
  );
}
