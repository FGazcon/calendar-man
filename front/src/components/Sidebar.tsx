import {
  LayoutDashboard,
  Target,
  Compass,
  Repeat,
  CalendarDays,
  Download,
  RotateCcw,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';
import { AVAILABLE_YEARS } from '../lib/constants';
import { getYearCountdown } from '../lib/dates';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  activeYear: number;
  onChangeYear: (year: number) => void;
  counts: {
    commitments: number;
    interests: number;
    habits: number;
  };
  onExportBackup: () => void;
  onResetDemo: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'overview',
    label: 'Resumen',
    subtitle: 'Vista general del día',
    icon: LayoutDashboard,
  },
  {
    id: 'commitments',
    label: 'Compromisos',
    subtitle: 'Metas y sub-metas',
    icon: Target,
  },
  {
    id: 'interests',
    label: 'Intereses',
    subtitle: 'Por aprender y explorar',
    icon: Compass,
  },
  {
    id: 'habits',
    label: 'Hábitos',
    subtitle: 'Buenos y malos',
    icon: Repeat,
  },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  activeYear,
  onChangeYear,
  counts,
  onExportBackup,
  onResetDemo,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const yearInfo = getYearCountdown(activeYear);

  const countFor = (id: NavSection) => {
    if (id === 'commitments') return counts.commitments;
    if (id === 'interests') return counts.interests;
    if (id === 'habits') return counts.habits;
    return null;
  };

  const content = (
    <div className="flex h-full flex-col bg-[#F2EFE8]/95 border-r border-[#E4DEC9]/90 px-4 py-5 select-none">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E4D40] text-[#F7F5F0] shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold leading-tight text-[#1C1B18] tracking-tight">
              Calendar Man
            </div>
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A7468]">
              Almanaque personal
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden rounded-lg p-1.5 text-[#6B665B] hover:bg-[#E6E1D6]/70"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Selector de año */}
      <div className="mb-5 px-1">
        <div className="flex items-center justify-between rounded-xl bg-white/80 border border-[#E6E1D6] p-1">
          {AVAILABLE_YEARS.map((year) => {
            const active = year === activeYear;
            return (
              <button
                key={year}
                type="button"
                onClick={() => onChangeYear(year)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1E4D40] text-white shadow-xs'
                    : 'text-[#6B665B] hover:text-[#1C1B18] hover:bg-[#F2EFE8]'
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 space-y-1">
        <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8A8478]">
          Espacio
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badge = countFor(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-white text-[#1C1B18] shadow-[0_2px_10px_-4px_rgba(28,27,24,0.12)] border border-[#E6E1D6]'
                  : 'text-[#5C574D] hover:bg-white/60 hover:text-[#1C1B18] border border-transparent'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  active
                    ? 'bg-[#E8F0ED] text-[#1E4D40]'
                    : 'bg-transparent text-[#7A7468]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className={`text-sm leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </div>
                <div className="truncate text-[11px] text-[#868074] mt-0.5">
                  {item.subtitle}
                </div>
              </div>
              {badge !== null && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    active
                      ? 'bg-[#E8F0ED] text-[#1E4D40]'
                      : 'bg-[#E9E4D8] text-[#6B665B]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Progreso del ciclo */}
      <div className="mt-6 space-y-3">
        <div className="rounded-xl bg-white/85 border border-[#E6E1D6] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#868074]">
            <span>Ciclo {activeYear}</span>
            <span className="tabular-nums text-[#1E4D40]">{yearInfo.progressPercent}%</span>
          </div>
          <div className="mt-1.5 font-display text-base font-medium text-[#1C1B18]">
            {yearInfo.label}
          </div>
          <div className="text-xs text-[#6B665B]">{yearInfo.sublabel}</div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE7DC]">
            <div
              className="h-full rounded-full bg-[#1E4D40] transition-all duration-500"
              style={{ width: `${Math.max(yearInfo.mode === 'upcoming' ? 4 : 0, yearInfo.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Estado de datos y acciones */}
        <div className="px-1 pt-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-[#7A7468]">
            <span className="h-2 w-2 rounded-full bg-[#2F6F4E]" />
            <span>Almacenamiento local</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onExportBackup}
              title="Exportar respaldo JSON"
              className="rounded-lg p-1.5 text-[#6B665B] hover:bg-white hover:text-[#1C1B18] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              title="Restaurar datos de ejemplo"
              className="rounded-lg p-1.5 text-[#6B665B] hover:bg-white hover:text-[#9E3B3B] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {content}
      </aside>

      {/* Mobile drawer (preparado para responsive / iOS webapp) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#1C1B18]/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
