import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  AlertCircle,
} from 'lucide-react';
import type { Commitment, Habit, HabitLogStatus, Interest, NavSection } from '../../types';
import {
  ACCENT_COLORS,
  CATEGORY_META,
  INTEREST_FORMAT_META,
  INTEREST_STATUS_META,
  PRIORITY_META,
} from '../../lib/constants';
import {
  addDays,
  formatLongDate,
  formatShortDate,
  getTodayKey,
  getWeekdayInitial,
  getYearCountdown,
  toDateKey,
} from '../../lib/dates';
import {
  getCommitmentProgress,
  getHabitStreak,
  getNextSubGoal,
  getTodayHabitsSummary,
} from '../../lib/stats';

interface OverviewViewProps {
  activeYear: number;
  commitments: Commitment[];
  interests: Interest[];
  habits: Habit[];
  onNavigate: (section: NavSection, focusId?: string) => void;
  onToggleSubGoal: (commitmentId: string, subGoalId: string) => void;
  onSetHabitLog: (habitId: string, dateKey: string, status: HabitLogStatus | null) => void;
  onOpenNewCommitment: () => void;
  onOpenNewHabit: () => void;
}

export function OverviewView({
  activeYear,
  commitments,
  interests,
  habits,
  onNavigate,
  onToggleSubGoal,
  onSetHabitLog,
  onOpenNewCommitment,
  onOpenNewHabit,
}: OverviewViewProps) {
  const today = new Date();
  const todayKey = getTodayKey();
  const yearInfo = getYearCountdown(activeYear);

  const activeCommitments = commitments.filter((c) => c.status === 'en_curso');
  const completedCommitments = commitments.filter((c) => c.status === 'completado');
  const allSubGoals = commitments.flatMap((c) => c.subGoals);
  const doneSubGoals = allSubGoals.filter((s) => s.completed).length;

  const avgCommitmentProgress =
    activeCommitments.length > 0
      ? Math.round(
          activeCommitments.reduce((acc, c) => acc + getCommitmentProgress(c).percent, 0) /
            activeCommitments.length,
        )
      : completedCommitments.length > 0
        ? 100
        : 0;

  const exploringInterests = interests.filter((i) => i.status === 'explorando');
  const queuedInterests = interests.filter((i) => i.status === 'en_lista');
  const masteredInterests = interests.filter((i) => i.status === 'dominado');

  const todaySummary = getTodayHabitsSummary(habits);
  const goodHabits = habits.filter((h) => h.type === 'bueno');
  const badHabits = habits.filter((h) => h.type === 'malo');

  const last7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const cycleTodayGood = (habit: Habit) => {
    const current = habit.logs[todayKey];
    onSetHabitLog(habit.id, todayKey, current === 'cumplido' ? null : 'cumplido');
  };

  const cycleTodayBad = (habit: Habit) => {
    const current = habit.logs[todayKey];
    if (!current) onSetHabitLog(habit.id, todayKey, 'cumplido');
    else if (current === 'cumplido') onSetHabitLog(habit.id, todayKey, 'recaida');
    else onSetHabitLog(habit.id, todayKey, null);
  };

  const spotlightCommitments = [...activeCommitments]
    .sort((a, b) => {
      const rank = { alta: 0, media: 1, baja: 2 };
      return rank[a.priority] - rank[b.priority];
    })
    .slice(0, 3);

  const featuredInterests = [...exploringInterests, ...queuedInterests].slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Encabezado editorial */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#E6E1D6] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F0ED] border border-[#C8DBD3] px-3 py-1 text-xs font-medium text-[#1E4D40] mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {yearInfo.label} · {yearInfo.sublabel}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-[34px] font-medium text-[#1C1B18] tracking-tight leading-tight">
            {yearInfo.mode === 'upcoming'
              ? `Preparando tu año ${activeYear}`
              : `Tu panorama de ${activeYear}`}
          </h1>
          <p className="mt-1.5 text-sm text-[#6B665B]">{formatLongDate(today)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6C7] bg-white px-4 py-2.5 text-sm font-medium text-[#2E2B25] hover:bg-[#F5F2EC] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#1E4D40]" />
            Nuevo hábito
          </button>
          <button
            type="button"
            onClick={onOpenNewCommitment}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nuevo compromiso
          </button>
        </div>
      </header>

      {/* Indicadores clave */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('commitments')}
          className="text-left rounded-2xl bg-white border border-[#E6E1D6] p-5 hover:border-[#CBC2B0] hover:shadow-[0_8px_24px_-16px_rgba(28,27,24,0.2)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
              Compromisos
            </span>
            <Target className="h-4 w-4 text-[#1E4D40]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-[#1C1B18] tabular-nums">
              {activeCommitments.length}
            </span>
            <span className="text-xs text-[#6B665B]">
              activos · {completedCommitments.length} completados
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFEAE0]">
              <div
                className="h-full rounded-full bg-[#1E4D40] transition-all duration-500"
                style={{ width: `${avgCommitmentProgress}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-[#1E4D40] tabular-nums">
              {avgCommitmentProgress}%
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('commitments')}
          className="text-left rounded-2xl bg-white border border-[#E6E1D6] p-5 hover:border-[#CBC2B0] hover:shadow-[0_8px_24px_-16px_rgba(28,27,24,0.2)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
              Sub-metas
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#2F6F4E]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-[#1C1B18] tabular-nums">
              {doneSubGoals}
            </span>
            <span className="text-xs text-[#6B665B] tabular-nums">
              de {allSubGoals.length} pasos logrados
            </span>
          </div>
          <p className="mt-3 text-xs text-[#7A7468]">
            {allSubGoals.length - doneSubGoals === 0
              ? 'Todo al día en tus planes'
              : `${allSubGoals.length - doneSubGoals} pasos pendientes por avanzar`}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('interests')}
          className="text-left rounded-2xl bg-white border border-[#E6E1D6] p-5 hover:border-[#CBC2B0] hover:shadow-[0_8px_24px_-16px_rgba(28,27,24,0.2)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
              Intereses
            </span>
            <Compass className="h-4 w-4 text-[#3B5387]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-[#1C1B18] tabular-nums">
              {exploringInterests.length}
            </span>
            <span className="text-xs text-[#6B665B]">explorando ahora</span>
          </div>
          <p className="mt-3 text-xs text-[#7A7468] tabular-nums">
            {queuedInterests.length} en lista · {masteredInterests.length} integrados
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('habits')}
          className="text-left rounded-2xl bg-white border border-[#E6E1D6] p-5 hover:border-[#CBC2B0] hover:shadow-[0_8px_24px_-16px_rgba(28,27,24,0.2)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
              Hábitos hoy
            </span>
            <Flame className="h-4 w-4 text-[#B85D3B]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-[#1C1B18] tabular-nums">
              {todaySummary.totalDone}/{todaySummary.totalHabits}
            </span>
            <span className="text-xs text-[#6B665B]">registrados</span>
          </div>
          <p className="mt-3 text-xs text-[#7A7468] tabular-nums">
            {todaySummary.goodDone}/{todaySummary.goodTotal} buenos ·{' '}
            {todaySummary.badClean}/{todaySummary.badTotal} sin recaída
          </p>
        </button>
      </section>

      {/* Contenido principal en 2 columnas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda */}
        <div className="xl:col-span-7 space-y-6">
          {/* Compromisos en foco */}
          <section className="rounded-2xl bg-white border border-[#E6E1D6] p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-medium text-[#1C1B18]">
                  Compromisos en foco
                </h2>
                <p className="text-xs text-[#6B665B] mt-0.5">
                  Avanza marcando el siguiente paso de cada meta
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('commitments')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4D40] hover:underline cursor-pointer"
              >
                Ver todos
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {spotlightCommitments.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F4] border border-dashed border-[#DDD6C7] px-4 py-6 text-center text-sm text-[#6B665B]">
                No tienes compromisos activos en {activeYear}. Crea el primero para empezar.
              </p>
            ) : (
              <div className="space-y-3.5">
                {spotlightCommitments.map((c) => {
                  const progress = getCommitmentProgress(c);
                  const nextStep = getNextSubGoal(c);
                  const accent = ACCENT_COLORS[c.color];
                  const cat = CATEGORY_META[c.category];
                  const prio = PRIORITY_META[c.priority];

                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#EAE5DA] bg-[#FCFBF8] p-4 hover:border-[#D3CBB9] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                            >
                              {cat.label}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${prio.className}`}
                            >
                              Prioridad {prio.label.toLowerCase()}
                            </span>
                            {c.targetDate && (
                              <span className="text-[11px] text-[#7A7468] tabular-nums">
                                Meta: {formatShortDate(c.targetDate)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigate('commitments', c.id)}
                            className="text-left text-[15px] font-semibold text-[#1C1B18] hover:text-[#1E4D40] transition-colors cursor-pointer"
                          >
                            {c.title}
                          </button>
                        </div>
                        <span className="shrink-0 font-display text-lg font-medium text-[#1C1B18] tabular-nums">
                          {progress.percent}%
                        </span>
                      </div>

                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE5DA]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${accent.bar}`}
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        {nextStep ? (
                          <button
                            type="button"
                            onClick={() => onToggleSubGoal(c.id, nextStep.id)}
                            className="group flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-white border border-[#E6E1D6] px-3 py-2 text-left text-xs text-[#3C3831] hover:border-[#1E4D40] transition-colors cursor-pointer"
                          >
                            <Circle className="h-3.5 w-3.5 shrink-0 text-[#9B9486] group-hover:text-[#1E4D40]" />
                            <span className="truncate">
                              <span className="font-medium text-[#7A7468]">Siguiente paso: </span>
                              {nextStep.title}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F6F4E]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Todos los pasos completados
                          </span>
                        )}
                        <span className="shrink-0 text-[11px] font-medium text-[#7A7468] tabular-nums">
                          {progress.completed}/{progress.total}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Hábitos de hoy (check-in rápido) */}
          <section className="rounded-2xl bg-white border border-[#E6E1D6] p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-medium text-[#1C1B18]">
                  Check-in de hoy
                </h2>
                <p className="text-xs text-[#6B665B] mt-0.5">
                  Marca tus hábitos buenos cumplidos y tus días libres de malos hábitos
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4D40] hover:underline cursor-pointer"
              >
                Abrir matriz
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {habits.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F4] border border-dashed border-[#DDD6C7] px-4 py-6 text-center text-sm text-[#6B665B]">
                Aún no has definido hábitos para {activeYear}.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Buenos */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2F6F4E] px-1">
                    <span>Buenos hábitos</span>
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
                        onClick={() => cycleTodayGood(habit)}
                        className={`w-full flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                          done
                            ? 'bg-[#EAF3EE] border-[#BED8C8] text-[#1C3D2C]'
                            : 'bg-[#FCFBF8] border-[#E8E3D8] text-[#2E2B25] hover:border-[#C7DFCE]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            done
                              ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white'
                              : 'bg-white border-[#CFC8B9]'
                          }`}
                        >
                          {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                        </span>
                        <span
                          className={`flex-1 truncate text-xs font-medium ${
                            done ? 'line-through decoration-[#2F6F4E]/45' : ''
                          }`}
                        >
                          {habit.title}
                        </span>
                        {streak > 0 && (
                          <span className="shrink-0 text-[11px] font-semibold text-[#2F6F4E] tabular-nums">
                            {streak}d
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Malos */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9E3B3B] px-1">
                    <span>Hábitos a evitar</span>
                    <span className="tabular-nums">
                      {todaySummary.badClean}/{todaySummary.badTotal} limpios
                    </span>
                  </div>
                  {badHabits.map((habit) => {
                    const status = habit.logs[todayKey];
                    const clean = status === 'cumplido';
                    const relapse = status === 'recaida';
                    const streak = getHabitStreak(habit);
                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => cycleTodayBad(habit)}
                        title="Clic para alternar: sin marcar → día limpio → recaída"
                        className={`w-full flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                          clean
                            ? 'bg-[#EAF3EE] border-[#BED8C8] text-[#1C3D2C]'
                            : relapse
                              ? 'bg-[#F8ECEC] border-[#E5C4C4] text-[#7D2929]'
                              : 'bg-[#FCFBF8] border-[#E8E3D8] text-[#2E2B25] hover:border-[#D9CFC0]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            clean
                              ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white'
                              : relapse
                                ? 'bg-[#9E3B3B] border-[#9E3B3B] text-white'
                                : 'bg-white border-[#CFC8B9]'
                          }`}
                        >
                          {clean && <ShieldCheck className="h-3.5 w-3.5" />}
                          {relapse && <AlertCircle className="h-3.5 w-3.5" />}
                        </span>
                        <span className="flex-1 truncate text-xs font-medium">{habit.title}</span>
                        <span
                          className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                            relapse
                              ? 'text-[#9E3B3B]'
                              : clean
                                ? 'text-[#2F6F4E]'
                                : 'text-[#868074]'
                          }`}
                        >
                          {relapse ? 'Recaída' : clean ? `${streak}d limpio` : 'Pendiente'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha */}
        <div className="xl:col-span-5 space-y-6">
          {/* Pulso de los últimos 7 días */}
          <section className="rounded-2xl bg-white border border-[#E6E1D6] p-6">
            <h2 className="font-display text-xl font-medium text-[#1C1B18]">
              Constancia semanal
            </h2>
            <p className="text-xs text-[#6B665B] mt-0.5 mb-5">
              Cumplimiento acumulado de tus hábitos los últimos 7 días
            </p>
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
                    <div className="relative h-24 w-full rounded-xl bg-[#F4F1EA] border border-[#EAE5DA] overflow-hidden flex items-end p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${
                          relapses > 0 && pct < 50 ? 'bg-[#C96B59]' : 'bg-[#1E4D40]'
                        }`}
                        style={{ height: `${Math.max(ok > 0 ? 12 : 0, pct)}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isToday ? 'text-[#1E4D40]' : 'text-[#7A7468]'
                      }`}
                    >
                      {getWeekdayInitial(date)}
                    </span>
                    <span className="text-[10px] text-[#8A8478] tabular-nums">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Cola de intereses */}
          <section className="rounded-2xl bg-white border border-[#E6E1D6] p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-medium text-[#1C1B18]">
                  Intereses en órbita
                </h2>
                <p className="text-xs text-[#6B665B] mt-0.5">
                  Temas, libros y habilidades que llaman tu atención
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('interests')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5387] hover:underline cursor-pointer"
              >
                Explorar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {featuredInterests.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F4] border border-dashed border-[#DDD6C7] px-4 py-6 text-center text-sm text-[#6B665B]">
                Agrega cosas que te gustaría aprender o probar este año.
              </p>
            ) : (
              <div className="space-y-2.5">
                {featuredInterests.map((item) => {
                  const statusMeta = INTEREST_STATUS_META[item.status];
                  const formatMeta = INTEREST_FORMAT_META[item.format];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate('interests', item.id)}
                      className="w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF8] px-4 py-3 text-left hover:border-[#C5D0E6] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1C1B18] leading-snug">
                          {item.title}
                        </span>
                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.shortLabel}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#7A7468]">
                        <span>{formatMeta.label}</span>
                        <span>·</span>
                        <span>{CATEGORY_META[item.category].label}</span>
                        <span className="ml-auto flex items-center gap-0.5" title={`Curiosidad ${item.curiosity}/3`}>
                          {[1, 2, 3].map((dot) => (
                            <span
                              key={dot}
                              className={`h-1.5 w-1.5 rounded-full ${
                                dot <= item.curiosity ? 'bg-[#3B5387]' : 'bg-[#DED8CC]'
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
