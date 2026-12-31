import { useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Pencil,
  Plus,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import type { Habit, HabitLogStatus, HabitType } from '../../types';
import { CATEGORY_META } from '../../lib/constants';
import {
  addDays,
  formatMonthYear,
  formatWeekRange,
  getMonthCalendarDays,
  getTodayKey,
  getWeekDates,
  getWeekdayShort,
  startOfWeekMonday,
  toDateKey,
} from '../../lib/dates';
import {
  getHabitRollingRate,
  getHabitStreak,
  getHabitWeekCount,
} from '../../lib/stats';
import { EmptyState } from '../ui/EmptyState';

interface HabitsViewProps {
  habits: Habit[];
  onOpenNew: (defaultType?: HabitType) => void;
  onOpenEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  onSetLog: (habitId: string, dateKey: string, status: HabitLogStatus | null) => void;
}

export function HabitsView({
  habits,
  onOpenNew,
  onOpenEdit,
  onDelete,
  onSetLog,
}: HabitsViewProps) {
  const [typeFilter, setTypeFilter] = useState<'todos' | HabitType>('todos');
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeekMonday(new Date()));
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const todayKey = getTodayKey();
  const weekDates = getWeekDates(weekStart);

  const filtered = habits.filter((h) => {
    if (typeFilter !== 'todos' && h.type !== typeFilter) return false;
    return true;
  });

  const selectedHabit =
    filtered.find((h) => h.id === selectedHabitId) ?? filtered[0] ?? null;

  const goodCount = habits.filter((h) => h.type === 'bueno').length;
  const badCount = habits.filter((h) => h.type === 'malo').length;

  const handleCellClick = (habit: Habit, dateKey: string) => {
    const current = habit.logs[dateKey];
    if (habit.type === 'bueno') {
      onSetLog(habit.id, dateKey, current === 'cumplido' ? null : 'cumplido');
    } else {
      if (!current) onSetLog(habit.id, dateKey, 'cumplido');
      else if (current === 'cumplido') onSetLog(habit.id, dateKey, 'recaida');
      else onSetLog(habit.id, dateKey, null);
    }
  };

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const monthCells = getMonthCalendarDays(calendarMonth.year, calendarMonth.month);

  return (
    <div className="space-y-6">
      {/* Header Swiss */}
      <header className="animate-band">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8B929E] mb-2.5 flex items-center gap-2.5">
              <span className="text-[#8DC2A1] font-semibold">04</span>
              <span className="h-px w-6 bg-[#414652]" />
              <span>Hábitos</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F2F2F0] tracking-[-0.04em] leading-none">
              Hábitos
            </h1>
            <p className="mt-2.5 text-xs text-[#8B929E]">
              Construye rutinas positivas y protege tus rachas evitando malos hábitos.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenNew('malo')}
              className="swiss-btn-primary inline-flex items-center gap-1.5 border border-[#573636] bg-[#2A1C1C] px-3.5 py-2.5 text-xs font-semibold text-[#D89999] hover:border-[#C47878] cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              A evitar
            </button>
            <button
              type="button"
              onClick={() => onOpenNew('bueno')}
              className="swiss-btn-primary inline-flex items-center gap-1.5 bg-[#F2F2F0] px-4 py-2.5 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Nuevo hábito
            </button>
          </div>
        </div>
        <div className="h-px w-full bg-[#3A404B] animate-rule" />
      </header>

      {/* Filtros y navegación semanal */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between animate-band stagger-1">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { key: 'todos' as const, label: 'Todos', count: habits.length },
            { key: 'bueno' as const, label: 'Buenos', count: goodCount },
            { key: 'malo' as const, label: 'A evitar', count: badCount },
          ].map((tab) => {
            const active = typeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? tab.key === 'malo'
                      ? 'bg-[#2A1C1C] border-[#C47878] text-[#D89999]'
                      : 'bg-[#2E323C] border-[#6E7582] text-[#F4F4F5]'
                    : 'bg-[#1C1E23] border-[#2F333B] text-[#B4B9C2] hover:border-[#464C59] hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] text-[#8B929E] tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWeekStart((prev) => addDays(prev, -7))}
            aria-label="Semana anterior"
            className="border border-[#2F333B] bg-[#1C1E23] p-2 text-[#B4B9C2] hover:border-[#545B6A] hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <div className="min-w-[164px] text-center border border-[#2F333B] bg-[#181A1F] px-3 py-1.5 font-mono text-[11px] font-medium text-[#E4E4E7] tabular-nums">
            {formatWeekRange(weekStart)}
          </div>
          <button
            type="button"
            onClick={() => setWeekStart((prev) => addDays(prev, 7))}
            aria-label="Semana siguiente"
            className="border border-[#2F333B] bg-[#1C1E23] p-2 text-[#B4B9C2] hover:border-[#545B6A] hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(startOfWeekMonday(new Date()))}
            className="border border-[#2F333B] bg-[#1C1E23] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[#D4D4D8] hover:border-[#6E7582] transition-colors cursor-pointer"
          >
            Hoy
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Repeat className="h-5 w-5" />}
          title="No hay hábitos registrados en esta vista"
          description="Empieza definiendo un hábito bueno para construir o uno que quieras evitar."
          action={
            <button
              type="button"
              onClick={() => onOpenNew(typeFilter === 'malo' ? 'malo' : 'bueno')}
              className="inline-flex items-center gap-2 bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Crear hábito
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Matriz semanal */}
          <section className="overflow-x-auto bg-[#1C1E23]/95 border border-[#2F333B] animate-band stagger-2">
            <table className="w-full border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#2F333B] bg-[#181A1F]">
                  <th className="px-5 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E] w-[300px]">
                    Hábito
                  </th>
                  {weekDates.map((date) => {
                    const key = toDateKey(date);
                    const isToday = key === todayKey;
                    return (
                      <th key={key} className="px-2 py-2.5 text-center w-16">
                        <div
                          className={`inline-flex flex-col items-center px-2 py-1 border ${
                            isToday
                              ? 'bg-[#2C3039] border-[#6E7582] text-[#F4F4F5]'
                              : 'border-transparent text-[#8B929E]'
                          }`}
                        >
                          <span className="font-mono text-[9px] font-semibold uppercase">
                            {getWeekdayShort(date)}
                          </span>
                          <span className="font-mono text-xs font-bold tabular-nums mt-0.5">
                            {date.getDate()}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                  <th className="px-4 py-3 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
                    Semana
                  </th>
                  <th className="px-4 py-3 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
                    Racha
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2F37]">
                {filtered.map((habit) => {
                  const streak = getHabitStreak(habit);
                  const weekStats = getHabitWeekCount(habit, weekDates);
                  const cat = CATEGORY_META[habit.category];
                  const isSelected = selectedHabit?.id === habit.id;
                  const isBad = habit.type === 'malo';

                  return (
                    <tr
                      key={habit.id}
                      onClick={() => setSelectedHabitId(habit.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#262932]' : 'hover:bg-[#22252B]'
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border ${
                              isBad
                                ? 'bg-[#2A1C1C] border-[#573636] text-[#D89999]'
                                : 'bg-[#1B2A22] border-[#345242] text-[#A9D6B9]'
                            }`}
                          >
                            {isBad ? (
                              <ShieldAlert className="h-3.5 w-3.5" />
                            ) : (
                              <Sprout className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#F4F4F5] leading-snug">
                              {habit.title}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[#8B929E]">
                              <span className={`h-1.5 w-1.5 ${cat.dotClass}`} />
                              <span>{cat.label}</span>
                              <span>·</span>
                              <span className="tabular-nums">
                                {isBad ? 'EVITAR' : `${habit.targetPerWeek}D/SEM`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {weekDates.map((date) => {
                        const key = toDateKey(date);
                        const status = habit.logs[key];
                        const isFuture = key > todayKey;
                        const isToday = key === todayKey;

                        return (
                          <td
                            key={key}
                            className="px-2 py-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => handleCellClick(habit, key)}
                              title={
                                isBad
                                  ? status === 'cumplido'
                                    ? 'Día limpio (clic para marcar recaída)'
                                    : status === 'recaida'
                                      ? 'Recaída (clic para limpiar)'
                                      : 'Sin registro (clic para marcar día limpio)'
                                  : status === 'cumplido'
                                    ? 'Cumplido (clic para desmarcar)'
                                    : 'Marcar como cumplido'
                              }
                              className={`mx-auto flex h-8 w-8 items-center justify-center border transition-all duration-150 cursor-pointer active:scale-90 ${
                                status === 'cumplido'
                                  ? 'bg-[#8DC2A1] border-[#8DC2A1] text-[#111E17] hover:bg-[#A9D6B9]'
                                  : status === 'recaida'
                                    ? 'bg-[#C47878] border-[#C47878] text-[#1A0F0F] hover:bg-[#D89999]'
                                    : isToday
                                      ? 'bg-[#16181C] border-[#6E7582] hover:bg-[#19191F]'
                                      : isFuture
                                        ? 'bg-[#16181C]/60 border-dashed border-[#2F333B] hover:border-[#4D5361]'
                                        : 'bg-[#16181C] border-[#383D48] hover:border-[#585F6E]'
                              }`}
                            >
                              {status === 'cumplido' &&
                                (isBad ? (
                                  <ShieldCheck className="h-4 w-4" />
                                ) : (
                                  <Check className="h-4 w-4" strokeWidth={2.8} />
                                ))}
                              {status === 'recaida' && <AlertCircle className="h-4 w-4" />}
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-4 py-3 text-center">
                        <div className="font-mono text-xs font-semibold text-[#F4F4F5] tabular-nums">
                          {weekStats.completed}/{habit.targetPerWeek}
                        </div>
                        {isBad && weekStats.relapses > 0 && (
                          <div className="font-mono text-[10px] text-[#D89999] tabular-nums">
                            {weekStats.relapses} rec.
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                            streak > 0
                              ? 'bg-[#1B2A22] border-[#345242] text-[#A9D6B9]'
                              : 'bg-[#262930] border-[#353A44] text-[#8B929E]'
                          }`}
                        >
                          <Flame className="h-3 w-3" />
                          {streak}d
                        </span>
                      </td>

                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenEdit(habit)}
                            className="p-1.5 text-[#8B929E] hover:bg-[#313641] hover:text-white cursor-pointer"
                            title="Editar hábito"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(habit)}
                            className="p-1.5 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] cursor-pointer"
                            title="Eliminar hábito"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Leyenda */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B2F37] bg-[#181A1F] px-5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[#8B929E]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#8DC2A1]" />
                  Cumplido / limpio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#C47878]" />
                  Recaída
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 border border-[#545B6A] bg-[#16181C]" />
                  Vacío
                </span>
              </div>
              <span>Clic en fila para ver calendario mensual</span>
            </div>
          </section>

          {/* Detalle mensual del hábito seleccionado */}
          {selectedHabit && (
            <section key={selectedHabit.id} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-band stagger-3">
              <div className="lg:col-span-5 bg-[#1C1E23]/95 border border-[#2F333B] p-6 space-y-4">
                <div>
                  <span
                    className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider mb-2.5 ${
                      selectedHabit.type === 'malo'
                        ? 'bg-[#2A1C1C] border-[#573636] text-[#D89999]'
                        : 'bg-[#1B2A22] border-[#345242] text-[#A9D6B9]'
                    }`}
                  >
                    {selectedHabit.type === 'malo' ? 'Hábito a evitar' : 'Hábito positivo'}
                  </span>
                  <h2 className="font-display text-xl font-semibold text-[#F4F4F5] leading-snug">
                    {selectedHabit.title}
                  </h2>
                </div>

                {selectedHabit.description && (
                  <p className="text-xs leading-relaxed text-[#B4B9C2]">
                    {selectedHabit.description}
                  </p>
                )}

                {selectedHabit.cue && (
                  <div className="bg-[#181A1F] border border-[#2B2F37] p-3.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8B929E] mb-1">
                      {selectedHabit.type === 'malo'
                        ? 'Disparador y reemplazo'
                        : 'Señal / recordatorio'}
                    </div>
                    <p className="text-xs text-[#D4D4D8]">{selectedHabit.cue}</p>
                  </div>
                )}

                {(() => {
                  const streak = getHabitStreak(selectedHabit);
                  const rolling = getHabitRollingRate(selectedHabit, 14);
                  return (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="bg-[#181A1F] border border-[#2B2F37] p-3 text-center">
                        <div className="font-mono text-xl font-semibold text-[#F4F4F5] tabular-nums">
                          {streak}d
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider text-[#8B929E] mt-0.5">
                          {selectedHabit.type === 'malo' ? 'Limpia' : 'Racha'}
                        </div>
                      </div>
                      <div className="bg-[#181A1F] border border-[#2B2F37] p-3 text-center">
                        <div className="font-mono text-xl font-semibold text-[#A9D6B9] tabular-nums">
                          {rolling.rate}%
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider text-[#8B929E] mt-0.5">
                          14 días
                        </div>
                      </div>
                      <div className="bg-[#181A1F] border border-[#2B2F37] p-3 text-center">
                        <div className="font-mono text-xl font-semibold text-[#F4F4F5] tabular-nums">
                          {selectedHabit.type === 'malo' ? rolling.relapses : rolling.completed}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider text-[#8B929E] mt-0.5">
                          {selectedHabit.type === 'malo' ? 'Recaídas' : 'Hechos'}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="lg:col-span-7 bg-[#1C1E23]/95 border border-[#2F333B] p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-[#B4B9C2]" />
                    <h3 className="font-display text-sm font-semibold uppercase tracking-[0.04em] text-[#F4F4F5]">
                      {formatMonthYear(calendarMonth.year, calendarMonth.month)}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => shiftMonth(-1)}
                      className="border border-[#2F333B] bg-[#181A1F] p-1.5 text-[#B4B9C2] hover:border-[#545B6A] hover:text-white cursor-pointer"
                      aria-label="Mes anterior"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftMonth(1)}
                      className="border border-[#2F333B] bg-[#181A1F] p-1.5 text-[#B4B9C2] hover:border-[#545B6A] hover:text-white cursor-pointer"
                      aria-label="Mes siguiente"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                    <div
                      key={d}
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E7582]"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {monthCells.map((date, idx) => {
                    if (!date) return <div key={`empty-${idx}`} />;
                    const key = toDateKey(date);
                    const status = selectedHabit.logs[key];
                    const isToday = key === todayKey;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleCellClick(selectedHabit, key)}
                        className={`aspect-square border font-mono text-xs font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                          status === 'cumplido'
                            ? 'bg-[#8DC2A1] border-[#8DC2A1] text-[#111E17] hover:bg-[#A9D6B9]'
                            : status === 'recaida'
                              ? 'bg-[#C47878] border-[#C47878] text-[#1A0F0F] hover:bg-[#D89999]'
                              : isToday
                                ? 'bg-[#2C3039] border-[#6E7582] text-[#F4F4F5]'
                                : 'bg-[#181A1F] border-[#313641] text-[#B4B9C2] hover:border-[#545B6A] hover:text-white'
                        }`}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
