import {
  ArrowUpRight,
  Bell,
  CalendarClock,
  Check,
  X,
} from 'lucide-react';
import type { Commitment, Habit, HabitLogStatus, Interest, NavSection } from '../../types';
import { ACCENT_COLORS } from '../../lib/constants';
import {
  addDays,
  formatLongDate,
  formatShortDate,
  getTodayKey,
  getWeekdayInitial,
  toDateKey,
} from '../../lib/dates';
import {
  getCommitmentProgress,
  getHabitStreak,
  getNextCommitmentDeadline,
  getTodayHabitsSummary,
} from '../../lib/stats';

interface OverviewViewProps {
  commitments: Commitment[];
  interests: Interest[];
  habits: Habit[];
  onNavigate: (section: NavSection, focusId?: string) => void;
  onSetHabitLog: (habitId: string, dateKey: string, status: HabitLogStatus | null) => void;
}

export function OverviewView({
  commitments,
  interests,
  habits,
  onNavigate,
  onSetHabitLog,
}: OverviewViewProps) {
  const today = new Date();
  const todayKey = getTodayKey();

  const nextDeadline = getNextCommitmentDeadline(commitments);
  const todaySummary = getTodayHabitsSummary(habits);
  const goodHabits = habits.filter((h) => h.type === 'bueno');
  const badHabits = habits.filter((h) => h.type === 'malo');

  const last7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const activeCommitments = commitments
    .filter((c) => c.status === 'en_curso')
    .sort((a, b) => {
      const rank = { alta: 0, media: 1, baja: 2 };
      return rank[a.priority] - rank[b.priority];
    })
    .slice(0, 4);

  const featuredInterests = interests
    .filter((i) => i.status === 'explorando' || i.status === 'en_lista')
    .slice(0, 4);

  const toggleTodayGood = (habit: Habit) => {
    const current = habit.logs[todayKey];
    onSetHabitLog(habit.id, todayKey, current === 'cumplido' ? null : 'cumplido');
  };

  /**
   * En el home, los hábitos a evitar solo permiten señalar si se falló hoy
   * (sin registro ↔ recaída).
   */
  const toggleTodayBadFailure = (habit: Habit) => {
    const current = habit.logs[todayKey];
    onSetHabitLog(habit.id, todayKey, current === 'recaida' ? null : 'recaida');
  };

  const formatDeadlineText = (daysLeft: number) => {
    if (daysLeft === 0) return 'VENCE HOY';
    if (daysLeft === 1) return 'T-1 DÍA';
    if (daysLeft > 1) return `T-${daysLeft} DÍAS`;
    const ago = Math.abs(daysLeft);
    return ago === 1 ? 'VENCIDO +1D' : `VENCIDO +${ago}D`;
  };

  return (
    <div className="space-y-6">
      {/* Encabezado minimalista con próximo deadline */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#2F333B] pb-5">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B929E] mb-1.5">
            / resumen
          </div>
          <h1 className="font-display text-3xl sm:text-[34px] font-semibold text-[#F4F4F5] leading-tight">
            Hoy
          </h1>
          <p className="mt-1 font-mono text-xs text-[#8B929E]">{formatLongDate(today)}</p>
        </div>

        {nextDeadline && (
          <button
            type="button"
            onClick={() => onNavigate('commitments', nextDeadline.commitment.id)}
            className="group flex items-center gap-3.5 bg-[#1C1E23]/95 border border-[#353A44] px-4 py-2.5 text-left hover:border-[#545B6A] transition-colors cursor-pointer max-w-md"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center border ${
                nextDeadline.daysLeft < 0
                  ? 'bg-[#2A1C1C] border-[#573636] text-[#D89999]'
                  : 'bg-[#161619] border-[#3A404B] text-[#D4D4D8]'
              }`}
            >
              <CalendarClock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#F4F4F5] tabular-nums tracking-wide">
                <span
                  className={nextDeadline.daysLeft < 0 ? 'text-[#D89999]' : 'text-[#F4F4F5]'}
                >
                  {formatDeadlineText(nextDeadline.daysLeft)}
                </span>
                {nextDeadline.commitment.targetDate && (
                  <span className="font-normal text-[#8B929E]">
                    // {formatShortDate(nextDeadline.commitment.targetDate)}
                  </span>
                )}
              </div>
              <div className="truncate text-xs text-[#B4B9C2] group-hover:text-[#F4F4F5] transition-colors mt-0.5">
                {nextDeadline.commitment.title}
              </div>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6E7582] group-hover:text-[#D4D4D8] transition-colors" />
          </button>
        )}
      </header>

      {/* Grid principal anguloso */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Columna izquierda: Check-in de hoy + Compromisos en foco */}
        <div className="lg:col-span-7 space-y-5">
          {/* Check-in de hoy */}
          <section className="bg-[#1C1E23]/95 border border-[#2F333B]">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#2B2F37] bg-[#181A1F]">
              <h2 className="font-display text-sm font-semibold text-[#F4F4F5] uppercase tracking-[0.04em]">
                Check-in de hoy
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#8B929E] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                Hábitos
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-5">
              {habits.length === 0 ? (
                <p className="border border-dashed border-[#3E4450] bg-[#16181C] px-4 py-6 text-center text-xs text-[#8B929E]">
                  Sin hábitos configurados todavía.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Buenos hábitos */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A9D6B9] pb-1 border-b border-[#2B2F37]">
                      <span>Buenos</span>
                      <span className="tabular-nums">
                        {todaySummary.goodDone}/{todaySummary.goodTotal}
                      </span>
                    </div>
                    {goodHabits.map((habit) => {
                      const done = habit.logs[todayKey] === 'cumplido';
                      const streak = getHabitStreak(habit);
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => toggleTodayGood(habit)}
                          className={`w-full flex items-center gap-3 border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            done
                              ? 'bg-[#1B2A22] border-[#345242] text-[#D7EADF]'
                              : 'bg-[#22252B] border-[#2F333B] text-[#D4D4D8] hover:border-[#4D5361]'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                              done
                                ? 'bg-[#8DC2A1] border-[#8DC2A1] text-[#111E17]'
                                : 'bg-[#16181C] border-[#545B6A]'
                            }`}
                          >
                            {done && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span
                            className={`flex-1 truncate text-xs font-medium ${
                              done ? 'line-through decoration-[#8DC2A1]/45 text-[#A9D6B9]' : ''
                            }`}
                          >
                            {habit.title}
                          </span>
                          {streak > 0 && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-[#A9D6B9] tabular-nums">
                              {streak}d
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Hábitos a evitar — accionable únicamente para señalar fallo */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D89999] pb-1 border-b border-[#2B2F37]">
                      <span>A evitar</span>
                      <span className="tabular-nums text-[#B4B9C2]">
                        {todaySummary.badRelapsed}{' '}
                        {todaySummary.badRelapsed === 1 ? 'fallo' : 'fallos'}
                      </span>
                    </div>
                    {badHabits.map((habit) => {
                      const failed = habit.logs[todayKey] === 'recaida';
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => toggleTodayBadFailure(habit)}
                          title={
                            failed
                              ? 'Clic para deshacer el fallo registrado hoy'
                              : 'Clic para señalar que se falló hoy'
                          }
                          className={`w-full flex items-center gap-3 border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            failed
                              ? 'bg-[#2A1C1C] border-[#5E3B3B] text-[#E2B8B8]'
                              : 'bg-[#22252B] border-[#2F333B] text-[#D4D4D8] hover:border-[#573636]'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                              failed
                                ? 'bg-[#C47878] border-[#C47878] text-[#1A0F0F]'
                                : 'bg-[#16181C] border-[#545B6A]'
                            }`}
                          >
                            {failed && <X className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span className="flex-1 truncate text-xs font-medium">{habit.title}</span>
                          <span
                            className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${
                              failed ? 'text-[#D89999] font-semibold' : 'text-[#6E7582]'
                            }`}
                          >
                            {failed ? 'FALLÓ' : 'MARCAR'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Compromisos en foco (minimalista) */}
          <section className="bg-[#1C1E23]/95 border border-[#2F333B]">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#2B2F37] bg-[#181A1F]">
              <h2 className="font-display text-sm font-semibold text-[#F4F4F5] uppercase tracking-[0.04em]">
                Compromisos en foco
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('commitments')}
                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#8B929E] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                Ver detalle
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-5">
              {activeCommitments.length === 0 ? (
                <p className="border border-dashed border-[#3E4450] bg-[#16181C] px-4 py-5 text-center text-xs text-[#8B929E]">
                  No tienes compromisos activos por ahora.
                </p>
              ) : (
                <div className="divide-y divide-[#2B2F37]">
                  {activeCommitments.map((c) => {
                    const progress = getCommitmentProgress(c);
                    const accent = ACCENT_COLORS[c.color];
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onNavigate('commitments', c.id)}
                        className="group w-full py-3.5 first:pt-0.5 last:pb-0.5 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="truncate text-sm font-medium text-[#E4E4E7] group-hover:text-white transition-colors">
                            {c.title}
                          </span>
                          <span className="shrink-0 font-mono text-xs font-semibold text-[#B4B9C2] group-hover:text-[#F4F4F5] tabular-nums">
                            {progress.percent}%
                          </span>
                        </div>
                        <div className="mt-2 h-1 w-full bg-[#2B2F37] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${accent.bar}`}
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Columna derecha: Constancia semanal + Intereses en órbita */}
        <div className="lg:col-span-5 space-y-5">
          {/* Constancia semanal (últimos 7 días) */}
          <section className="bg-[#1C1E23]/95 border border-[#2F333B]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2B2F37] bg-[#181A1F]">
              <h2 className="font-display text-sm font-semibold text-[#F4F4F5] uppercase tracking-[0.04em]">
                Constancia semanal
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8B929E]">
                7 días
              </span>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-7 gap-2">
                {last7Days.map((date) => {
                  const key = toDateKey(date);
                  const total = habits.length || 1;
                  const ok = habits.filter((h) => h.logs[key] === 'cumplido').length;
                  const relapses = habits.filter((h) => h.logs[key] === 'recaida').length;
                  const pct = Math.round((ok / total) * 100);
                  const isToday = key === todayKey;
                  return (
                    <div key={key} className="flex flex-col items-center gap-1.5">
                      <div
                        className={`relative h-24 w-full bg-[#15171B] border overflow-hidden flex items-end p-1 ${
                          isToday ? 'border-[#6E7582]' : 'border-[#2B2F37]'
                        }`}
                      >
                        <div
                          className={`w-full transition-all duration-500 ${
                            relapses > 0 && pct < 50 ? 'bg-[#C47878]' : 'bg-[#8DC2A1]'
                          }`}
                          style={{ height: `${Math.max(ok > 0 ? 10 : 0, pct)}%` }}
                        />
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          isToday ? 'text-[#F4F4F5]' : 'text-[#8B929E]'
                        }`}
                      >
                        {getWeekdayInitial(date)}
                      </span>
                      <span className="font-mono text-[10px] text-[#6E7582] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Intereses en órbita (preparado para mensaje de noticia / recordatorio) */}
          <section className="bg-[#1C1E23]/95 border border-[#2F333B]">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#2B2F37] bg-[#181A1F]">
              <h2 className="font-display text-sm font-semibold text-[#F4F4F5] uppercase tracking-[0.04em]">
                Intereses en órbita
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('interests')}
                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#8B929E] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                Abrir
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-5">
              {featuredInterests.length === 0 ? (
                <p className="border border-dashed border-[#3E4450] bg-[#16181C] px-4 py-5 text-center text-xs text-[#8B929E]">
                  Aún no tienes intereses activos.
                </p>
              ) : (
                <div className="divide-y divide-[#2B2F37]">
                  {featuredInterests.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate('interests', item.id)}
                      className="group w-full py-3 first:pt-0.5 last:pb-0.5 text-left cursor-pointer"
                    >
                      <div className="text-sm font-medium text-[#E4E4E7] group-hover:text-white transition-colors">
                        {item.title}
                      </div>
                      {item.reminder ? (
                        <div className="mt-1.5 flex items-start gap-1.5 font-mono text-[11px] text-[#B4B9C2]">
                          <Bell className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8B929E]" />
                          <span className="leading-snug">{item.reminder}</span>
                        </div>
                      ) : (
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#6E7582]">
                          Sin novedades
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
