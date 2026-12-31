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
    if (daysLeft === 1) return 'FALTA 1 DÍA';
    if (daysLeft > 1) return `FALTAN ${daysLeft} DÍAS`;
    const ago = Math.abs(daysLeft);
    return ago === 1 ? 'VENCIDO +1D' : `VENCIDO +${ago}D`;
  };

  return (
    <div className="space-y-10">
      {/* Cabecera tipográfica suiza */}
      <header className="animate-band">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between pb-6">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8B929E] mb-3 flex items-center gap-2.5">
              <span className="text-[#8DC2A1] font-semibold">01</span>
              <span className="h-px w-6 bg-[#414652]" />
              <span>Resumen</span>
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-bold text-[#F2F2F0] leading-[0.95] tracking-[-0.045em]">
              Hoy
            </h1>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.06em] text-[#8B929E]">
              {formatLongDate(today)}
            </p>
          </div>

          {nextDeadline && (
            <button
              type="button"
              onClick={() => onNavigate('commitments', nextDeadline.commitment.id)}
              className="group flex items-start gap-4 border-l-2 border-[#3A404B] hover:border-[#F2F2F0] pl-4 py-1 text-left transition-all duration-200 cursor-pointer max-w-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E]">
                  <CalendarClock className="h-3 w-3 shrink-0" />
                  <span>Próximo plazo</span>
                </div>
                <div
                  className={`mt-1.5 font-display text-2xl font-bold leading-none tabular-nums ${
                    nextDeadline.daysLeft < 0 ? 'text-[#D89999]' : 'text-[#F2F2F0]'
                  }`}
                >
                  {formatDeadlineText(nextDeadline.daysLeft)}
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-[#B4B9C2] group-hover:text-white transition-colors">
                  <span className="truncate">{nextDeadline.commitment.title}</span>
                  {nextDeadline.commitment.targetDate && (
                    <span className="shrink-0 font-mono text-[10px] text-[#6E7582]">
                      {formatShortDate(nextDeadline.commitment.targetDate)}
                    </span>
                  )}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6E7582] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F2F2F0]" />
                </div>
              </div>
            </button>
          )}
        </div>
        <div className="h-px w-full bg-[#3A404B] animate-rule" />
      </header>

      {/* Bloque superior: Check-in de hoy (7 col) | Constancia semanal (5 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-start">
        {/* Check-in de hoy */}
        <section className="lg:col-span-7 animate-band stagger-1">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#2F333B] mb-5">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] tracking-[-0.02em]">
              Check-in de hoy
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="swiss-link group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E] hover:text-[#F2F2F0] transition-colors cursor-pointer"
            >
              Hábitos
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {habits.length === 0 ? (
            <p className="border border-dashed border-[#3E4450] bg-[#16181C]/60 px-4 py-8 text-center font-mono text-xs text-[#8B929E]">
              Sin hábitos configurados todavía.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Buenos hábitos */}
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A9D6B9] pb-2 mb-2 border-b border-[#2B2F37]">
                  <span>Buenos</span>
                  <span className="tabular-nums">
                    {todaySummary.goodDone}/{todaySummary.goodTotal}
                  </span>
                </div>
                <div className="divide-y divide-[#252830]">
                  {goodHabits.map((habit) => {
                    const done = habit.logs[todayKey] === 'cumplido';
                    const streak = getHabitStreak(habit);
                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => toggleTodayGood(habit)}
                        className={`group w-full flex items-center gap-3 px-2 py-3 text-left transition-all duration-200 cursor-pointer active:scale-[0.985] ${
                          done ? 'bg-[#1B2A22]/85' : 'hover:bg-[#1C1E23]'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-all duration-200 ${
                            done
                              ? 'bg-[#8DC2A1] border-[#8DC2A1] text-[#111E17] animate-check-pop'
                              : 'bg-transparent border-[#545B6A] group-hover:border-[#8DC2A1]'
                          }`}
                        >
                          {done && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <span
                          className={`flex-1 truncate text-xs font-medium transition-colors duration-200 ${
                            done
                              ? 'line-through decoration-[#8DC2A1]/45 text-[#A9D6B9]'
                              : 'text-[#D4D4D8] group-hover:text-white'
                          }`}
                        >
                          {habit.title}
                        </span>
                        {streak > 0 && (
                          <span className="shrink-0 font-mono text-[10px] font-semibold text-[#A9D6B9] tabular-nums">
                            {streak}d
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hábitos a evitar — solo señalar fallo */}
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D89999] pb-2 mb-2 border-b border-[#2B2F37]">
                  <span>A evitar</span>
                  <span className="tabular-nums text-[#8B929E]">
                    {todaySummary.badRelapsed}{' '}
                    {todaySummary.badRelapsed === 1 ? 'fallo' : 'fallos'}
                  </span>
                </div>
                <div className="divide-y divide-[#252830]">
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
                        className={`group w-full flex items-center gap-3 px-2 py-3 text-left transition-all duration-200 cursor-pointer active:scale-[0.985] ${
                          failed ? 'bg-[#2A1C1C]/90' : 'hover:bg-[#1C1E23]'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-all duration-200 ${
                            failed
                              ? 'bg-[#C47878] border-[#C47878] text-[#1A0F0F] animate-check-pop'
                              : 'bg-transparent border-[#545B6A] group-hover:border-[#C47878]'
                          }`}
                        >
                          {failed && <X className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <span
                          className={`flex-1 truncate text-xs font-medium transition-colors duration-200 ${
                            failed ? 'text-[#E2B8B8]' : 'text-[#D4D4D8] group-hover:text-white'
                          }`}
                        >
                          {habit.title}
                        </span>
                        <span
                          className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                            failed
                              ? 'text-[#D89999] font-semibold'
                              : 'text-[#6E7582] group-hover:text-[#B4B9C2]'
                          }`}
                        >
                          {failed ? 'FALLÓ' : 'MARCAR'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Constancia semanal (últimos 7 días) */}
        <section className="lg:col-span-5 animate-band stagger-2">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#2F333B] mb-5">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] tracking-[-0.02em]">
              Constancia semanal
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E]">
              Últimos 7 días
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 pt-2">
            {last7Days.map((date, i) => {
              const key = toDateKey(date);
              const total = habits.length || 1;
              const ok = habits.filter((h) => h.logs[key] === 'cumplido').length;
              const relapses = habits.filter((h) => h.logs[key] === 'recaida').length;
              const pct = Math.round((ok / total) * 100);
              const isToday = key === todayKey;
              return (
                <div key={key} className="group flex flex-col items-center gap-2">
                  <span className="font-mono text-[10px] text-[#6E7582] group-hover:text-[#F2F2F0] transition-colors tabular-nums">
                    {pct}%
                  </span>
                  <div
                    className={`relative h-36 w-full bg-[#181A1F] border-b transition-colors flex items-end ${
                      isToday ? 'border-[#F2F2F0]' : 'border-[#3A404B]'
                    }`}
                  >
                    <div
                      className={`w-full animate-bar-rise transition-all duration-500 ${
                        relapses > 0 && pct < 50 ? 'bg-[#C47878]' : 'bg-[#8DC2A1]'
                      }`}
                      style={{
                        height: `${Math.max(ok > 0 ? 8 : 0, pct)}%`,
                        animationDelay: `${120 + i * 45}ms`,
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      isToday ? 'text-[#F2F2F0]' : 'text-[#8B929E]'
                    }`}
                  >
                    {getWeekdayInitial(date)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Regla divisoria editorial */}
      <div className="h-px w-full bg-[#2F333B] animate-rule stagger-2" />

      {/* Bloque inferior: Compromisos en foco (7 col) | Intereses en órbita (5 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-start">
        {/* Compromisos en foco */}
        <section className="lg:col-span-7 animate-band stagger-3">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#2F333B] mb-2">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] tracking-[-0.02em]">
              Compromisos en foco
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('commitments')}
              className="swiss-link group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E] hover:text-[#F2F2F0] transition-colors cursor-pointer"
            >
              Ver detalle
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {activeCommitments.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-[#8B929E]">
              No tienes compromisos activos por ahora.
            </p>
          ) : (
            <div className="divide-y divide-[#252830]">
              {activeCommitments.map((c, idx) => {
                const progress = getCommitmentProgress(c);
                const accent = ACCENT_COLORS[c.color];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onNavigate('commitments', c.id)}
                    className="group w-full py-4 text-left transition-all duration-200 hover:pl-2 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-[10px] text-[#6E7582] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate font-display text-base font-medium text-[#E4E4E7] group-hover:text-white transition-colors">
                          {c.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-[#B4B9C2] group-hover:text-[#F2F2F0] tabular-nums">
                        {progress.percent}%
                      </span>
                    </div>
                    <div className="mt-2.5 ml-7 h-1 bg-[#252830] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${accent.bar}`}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Intereses en órbita */}
        <section className="lg:col-span-5 animate-band stagger-4">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#2F333B] mb-2">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] tracking-[-0.02em]">
              Intereses en órbita
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('interests')}
              className="swiss-link group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E] hover:text-[#F2F2F0] transition-colors cursor-pointer"
            >
              Abrir
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {featuredInterests.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-[#8B929E]">
              Aún no tienes intereses activos.
            </p>
          ) : (
            <div className="divide-y divide-[#252830]">
              {featuredInterests.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('interests', item.id)}
                  className="group w-full py-3.5 text-left transition-all duration-200 hover:pl-2 cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-[15px] font-medium text-[#E4E4E7] group-hover:text-white transition-colors">
                      {item.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6E7582] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#F2F2F0]" />
                  </div>
                  {item.reminder ? (
                    <div className="mt-1.5 flex items-start gap-2 font-mono text-[11px] text-[#B4B9C2]">
                      <Bell className="h-3 w-3 shrink-0 mt-0.5 text-[#8DC2A1]" />
                      <span className="leading-snug">{item.reminder}</span>
                    </div>
                  ) : (
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E7582]">
                      Sin novedades
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
