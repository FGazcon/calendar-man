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
      // Malo: vacío → cumplido (día limpio) → recaída → vacío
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
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#E6E1D6] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B18] tracking-tight">
            Hábitos
          </h1>
          <p className="mt-1 text-sm text-[#6B665B]">
            Construye rutinas positivas y protege tus rachas evitando malos hábitos día a día.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenNew('malo')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5C9C9] bg-[#FAF4F4] px-3.5 py-2.5 text-xs font-semibold text-[#8A2F2F] hover:bg-[#F5E7E7] transition-colors cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4" />
            Hábito a evitar
          </button>
          <button
            type="button"
            onClick={() => onOpenNew('bueno')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nuevo hábito
          </button>
        </div>
      </header>

      {/* Filtros y navegación semanal */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? tab.key === 'malo'
                      ? 'bg-[#9E3B3B] text-white'
                      : 'bg-[#1E4D40] text-white'
                    : 'bg-white border border-[#E6E1D6] text-[#5C574D] hover:bg-[#F4F1EA]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F0ECE3] text-[#7A7468]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekStart((prev) => addDays(prev, -7))}
            aria-label="Semana anterior"
            className="rounded-xl border border-[#E6E1D6] bg-white p-2 text-[#5C574D] hover:bg-[#F4F1EA] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="min-w-[168px] text-center rounded-xl border border-[#E6E1D6] bg-white px-3 py-2 text-xs font-semibold text-[#1C1B18] tabular-nums">
            {formatWeekRange(weekStart)}
          </div>
          <button
            type="button"
            onClick={() => setWeekStart((prev) => addDays(prev, 7))}
            aria-label="Semana siguiente"
            className="rounded-xl border border-[#E6E1D6] bg-white p-2 text-[#5C574D] hover:bg-[#F4F1EA] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(startOfWeekMonday(new Date()))}
            className="rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#1E4D40] hover:bg-[#E8F0ED] transition-colors cursor-pointer"
          >
            Hoy
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Repeat className="h-6 w-6" />}
          title="No hay hábitos registrados en esta vista"
          description="Empieza definiendo un hábito bueno para construir o un mal hábito que quieras dejar atrás."
          action={
            <button
              type="button"
              onClick={() => onOpenNew(typeFilter === 'malo' ? 'malo' : 'bueno')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Crear hábito
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Matriz semanal */}
          <section className="overflow-x-auto rounded-2xl bg-white border border-[#E6E1D6] shadow-[0_6px_24px_-18px_rgba(28,27,24,0.2)]">
            <table className="w-full border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#EFEAE0] bg-[#FAF8F4]">
                  <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468] w-[300px]">
                    Hábito
                  </th>
                  {weekDates.map((date) => {
                    const key = toDateKey(date);
                    const isToday = key === todayKey;
                    return (
                      <th key={key} className="px-2 py-3 text-center w-16">
                        <div
                          className={`inline-flex flex-col items-center rounded-xl px-2.5 py-1.5 ${
                            isToday ? 'bg-[#1E4D40] text-white' : 'text-[#6B665B]'
                          }`}
                        >
                          <span className="text-[10px] font-semibold uppercase">
                            {getWeekdayShort(date)}
                          </span>
                          <span className="text-xs font-bold tabular-nums mt-0.5">
                            {date.getDate()}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                  <th className="px-4 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                    Semana
                  </th>
                  <th className="px-4 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                    Racha
                  </th>
                  <th className="px-4 py-3.5 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EDE4]">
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
                        isSelected ? 'bg-[#F8F6F0]' : 'hover:bg-[#FCFBF8]'
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                              isBad
                                ? 'bg-[#F8ECEC] border-[#E7CACA] text-[#9E3B3B]'
                                : 'bg-[#EAF3EE] border-[#CBE1D4] text-[#2F6F4E]'
                            }`}
                          >
                            {isBad ? (
                              <ShieldAlert className="h-4 w-4" />
                            ) : (
                              <Sprout className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#1C1B18] leading-snug">
                              {habit.title}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#7A7468]">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`}
                              />
                              <span>{cat.label}</span>
                              <span>·</span>
                              <span className="tabular-nums">
                                {isBad
                                  ? 'Evitar'
                                  : `Meta ${habit.targetPerWeek}d/sem`}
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
                              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                                status === 'cumplido'
                                  ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white shadow-xs hover:bg-[#255A3E]'
                                  : status === 'recaida'
                                    ? 'bg-[#9E3B3B] border-[#9E3B3B] text-white shadow-xs hover:bg-[#822E2E]'
                                    : isToday
                                      ? 'bg-white border-[#1E4D40]/45 hover:bg-[#E8F0ED]'
                                      : isFuture
                                        ? 'bg-[#FAF8F4]/60 border-dashed border-[#DFD9CC] hover:border-[#CFC7B7]'
                                        : 'bg-[#FCFBF8] border-[#E5DFD3] hover:border-[#BFB6A4]'
                              }`}
                            >
                              {status === 'cumplido' &&
                                (isBad ? (
                                  <ShieldCheck className="h-4 w-4" />
                                ) : (
                                  <Check className="h-4 w-4" strokeWidth={2.6} />
                                ))}
                              {status === 'recaida' && <AlertCircle className="h-4 w-4" />}
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-4 py-3 text-center">
                        <div className="text-xs font-semibold text-[#1C1B18] tabular-nums">
                          {weekStats.completed}/{habit.targetPerWeek}
                        </div>
                        {isBad && weekStats.relapses > 0 && (
                          <div className="text-[10px] font-medium text-[#9E3B3B] tabular-nums">
                            {weekStats.relapses}{' '}
                            {weekStats.relapses === 1 ? 'recaída' : 'recaídas'}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                            streak > 0
                              ? 'bg-[#EAF3EE] text-[#245A3E]'
                              : 'bg-[#F2EFE8] text-[#7A7468]'
                          }`}
                        >
                          <Flame className="h-3.5 w-3.5" />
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
                            className="rounded-lg p-1.5 text-[#7A7468] hover:bg-[#ECE7DC] hover:text-[#1C1B18] cursor-pointer"
                            title="Editar hábito"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(habit)}
                            className="rounded-lg p-1.5 text-[#7A7468] hover:bg-[#F8ECEC] hover:text-[#9E3B3B] cursor-pointer"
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
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] bg-[#FAF8F4] px-5 py-2.5 text-[11px] text-[#6B665B]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#2F6F4E]" />
                  Cumplido / día limpio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#9E3B3B]" />
                  Recaída (en hábitos a evitar)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-[#CFC8B9] bg-white" />
                  Sin registro
                </span>
              </div>
              <span>Haz clic en un hábito para ver su calendario mensual</span>
            </div>
          </section>

          {/* Detalle mensual / almanaque del hábito seleccionado */}
          {selectedHabit && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E6E1D6] p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold mb-2 ${
                        selectedHabit.type === 'malo'
                          ? 'bg-[#F8ECEC] border-[#E7CACA] text-[#9E3B3B]'
                          : 'bg-[#EAF3EE] border-[#CBE1D4] text-[#245A3E]'
                      }`}
                    >
                      {selectedHabit.type === 'malo' ? 'Hábito a evitar' : 'Hábito positivo'}
                    </span>
                    <h2 className="font-display text-2xl font-medium text-[#1C1B18] leading-snug">
                      {selectedHabit.title}
                    </h2>
                  </div>
                </div>

                {selectedHabit.description && (
                  <p className="text-sm leading-relaxed text-[#5C574D]">
                    {selectedHabit.description}
                  </p>
                )}

                {selectedHabit.cue && (
                  <div className="rounded-xl bg-[#FAF8F4] border border-[#EAE5DA] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468] mb-1">
                      {selectedHabit.type === 'malo'
                        ? 'Disparador y reemplazo'
                        : 'Señal / recordatorio'}
                    </div>
                    <p className="text-sm text-[#3C3831]">{selectedHabit.cue}</p>
                  </div>
                )}

                {(() => {
                  const streak = getHabitStreak(selectedHabit);
                  const rolling = getHabitRollingRate(selectedHabit, 14);
                  return (
                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      <div className="rounded-xl bg-[#F5F2EC] p-3 text-center">
                        <div className="font-display text-2xl font-medium text-[#1C1B18] tabular-nums">
                          {streak}d
                        </div>
                        <div className="text-[11px] text-[#6B665B]">
                          {selectedHabit.type === 'malo' ? 'Racha limpia' : 'Racha actual'}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#F5F2EC] p-3 text-center">
                        <div className="font-display text-2xl font-medium text-[#1E4D40] tabular-nums">
                          {rolling.rate}%
                        </div>
                        <div className="text-[11px] text-[#6B665B]">Últimos 14d</div>
                      </div>
                      <div className="rounded-xl bg-[#F5F2EC] p-3 text-center">
                        <div className="font-display text-2xl font-medium text-[#1C1B18] tabular-nums">
                          {selectedHabit.type === 'malo' ? rolling.relapses : rolling.completed}
                        </div>
                        <div className="text-[11px] text-[#6B665B]">
                          {selectedHabit.type === 'malo' ? 'Recaídas 14d' : 'Días hechos'}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E6E1D6] p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-[#1E4D40]" />
                    <h3 className="font-display text-lg font-medium text-[#1C1B18]">
                      {formatMonthYear(calendarMonth.year, calendarMonth.month)}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => shiftMonth(-1)}
                      className="rounded-lg border border-[#E6E1D6] p-1.5 text-[#5C574D] hover:bg-[#F4F1EA] cursor-pointer"
                      aria-label="Mes anterior"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftMonth(1)}
                      className="rounded-lg border border-[#E6E1D6] p-1.5 text-[#5C574D] hover:bg-[#F4F1EA] cursor-pointer"
                      aria-label="Mes siguiente"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                    <div
                      key={d}
                      className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8A8478]"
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
                        className={`aspect-square rounded-xl border text-xs font-semibold tabular-nums flex flex-col items-center justify-center transition-all cursor-pointer ${
                          status === 'cumplido'
                            ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white hover:bg-[#245A3E]'
                            : status === 'recaida'
                              ? 'bg-[#9E3B3B] border-[#9E3B3B] text-white hover:bg-[#822E2E]'
                              : isToday
                                ? 'bg-[#E8F0ED] border-[#1E4D40] text-[#1E4D40]'
                                : 'bg-[#FCFBF8] border-[#ECE7DC] text-[#4C473E] hover:border-[#C7BFAE]'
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
