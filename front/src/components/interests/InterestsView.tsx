import { useState } from 'react';
import {
  Compass,
  ExternalLink,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { Interest, InterestFormat, InterestStatus } from '../../types';
import {
  CATEGORY_META,
  INTEREST_FORMAT_META,
  INTEREST_FORMAT_OPTIONS,
  INTEREST_STATUS_META,
  INTEREST_STATUS_ORDER,
} from '../../lib/constants';
import { EmptyState } from '../ui/EmptyState';

interface InterestsViewProps {
  interests: Interest[];
  onOpenNew: (defaultStatus?: InterestStatus) => void;
  onOpenEdit: (interest: Interest) => void;
  onDelete: (interest: Interest) => void;
  onUpdateStatus: (interestId: string, status: InterestStatus) => void;
}

export function InterestsView({
  interests,
  onOpenNew,
  onOpenEdit,
  onDelete,
  onUpdateStatus,
}: InterestsViewProps) {
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState<'todos' | InterestFormat>('todos');

  const filtered = interests.filter((item) => {
    if (formatFilter !== 'todos' && item.format !== formatFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const inTitle = item.title.toLowerCase().includes(q);
      const inDesc = item.description.toLowerCase().includes(q);
      const inTags = item.tags.some((t) => t.toLowerCase().includes(q));
      if (!inTitle && !inDesc && !inTags) return false;
    }
    return true;
  });

  const renderCuriosityDots = (level: 1 | 2 | 3) => (
    <span
      className="inline-flex items-center gap-0.5"
      title={`Curiosidad: ${level === 1 ? 'Ligera' : level === 2 ? 'Alta' : 'Muy alta'}`}
    >
      {[1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={`h-1.5 w-1.5 rounded-full ${
            dot <= level ? 'bg-[#3B5387]' : 'bg-[#DED8CC]'
          }`}
        />
      ))}
    </span>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#E6E1D6] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B18] tracking-tight">
            Intereses
          </h1>
          <p className="mt-1 text-sm text-[#6B665B]">
            Un espacio tranquilo para guardar temas, habilidades, libros y cursos por descubrir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenNew('en_lista')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B5387] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2F436E] transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nuevo interés
        </button>
      </header>

      {/* Barra de controles */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8478]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tema, libro o etiqueta..."
              className="w-full rounded-xl border border-[#E6E1D6] bg-white pl-9 pr-3 py-2 text-sm text-[#1C1B18] placeholder:text-[#9C9587] focus:border-[#3B5387] focus:outline-none"
            />
          </div>
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as 'todos' | InterestFormat)}
            className="rounded-xl border border-[#E6E1D6] bg-white px-3 py-2 text-sm text-[#3C3831] focus:border-[#3B5387] focus:outline-none"
          >
            <option value="todos">Todos los formatos</option>
            {INTEREST_FORMAT_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {INTEREST_FORMAT_META[key].label}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center rounded-xl bg-[#EFEAE0] p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'board'
                ? 'bg-white text-[#1C1B18] shadow-xs'
                : 'text-[#6B665B] hover:text-[#1C1B18]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Tablero
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-[#1C1B18] shadow-xs'
                : 'text-[#6B665B] hover:text-[#1C1B18]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Lista
          </button>
        </div>
      </div>

      {/* Contenido */}
      {interests.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="Tu biblioteca de intereses está vacía"
          description="Anota esas cosas que te generan curiosidad para no perderlas entre pendientes diarios."
          action={
            <button
              type="button"
              onClick={() => onOpenNew('en_lista')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B5387] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2F436E] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Agregar primer interés
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="Sin coincidencias"
          description="No encontramos intereses que coincidan con tu búsqueda o formato seleccionado."
        />
      ) : viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {INTEREST_STATUS_ORDER.map((status) => {
            const meta = INTEREST_STATUS_META[status];
            const items = filtered.filter((i) => i.status === status);
            return (
              <section
                key={status}
                className="rounded-2xl bg-[#F2EFE8]/75 border border-[#E6E1D6] p-3.5 flex flex-col gap-3 min-h-[220px]"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${meta.headerAccent}`} />
                    <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3C3831]">
                      {meta.label}
                    </h2>
                    <span className="rounded-md bg-white/80 border border-[#E2DDD0] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B665B] tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenNew(status)}
                    title={`Añadir en ${meta.label}`}
                    className="rounded-lg p-1 text-[#7A7468] hover:bg-white hover:text-[#1C1B18] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2.5 flex-1">
                  {items.map((item) => {
                    const cat = CATEGORY_META[item.category];
                    return (
                      <article
                        key={item.id}
                        className="group rounded-xl bg-white border border-[#E6E1D6] p-3.5 shadow-[0_2px_10px_-6px_rgba(28,27,24,0.12)] hover:border-[#C5D0E6] transition-all space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${cat.badgeClass}`}
                          >
                            {cat.label}
                          </span>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => onOpenEdit(item)}
                              aria-label="Editar interés"
                              className="rounded p-1 text-[#7A7468] hover:bg-[#F2EFE8] hover:text-[#1C1B18] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item)}
                              aria-label="Eliminar interés"
                              className="rounded p-1 text-[#7A7468] hover:bg-[#F8ECEC] hover:text-[#9E3B3B] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-[#1C1B18] leading-snug">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#6B665B] line-clamp-3">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-[#F4F1EA] px-1.5 py-0.5 text-[10px] font-medium text-[#6B665B]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#F1EDE4] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[11px] text-[#7A7468]">
                            <span>{INTEREST_FORMAT_META[item.format].label}</span>
                            {renderCuriosityDots(item.curiosity)}
                          </div>
                          {item.resourceUrl && (
                            <a
                              href={item.resourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Abrir recurso"
                              className="rounded p-1 text-[#3B5387] hover:bg-[#EDF1F8] transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        {/* Cambio rápido de columna */}
                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateStatus(item.id, e.target.value as InterestStatus)
                          }
                          aria-label="Cambiar estado"
                          className="w-full rounded-lg border border-[#ECE7DC] bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-[#4C473E] focus:border-[#3B5387] focus:outline-none cursor-pointer"
                        >
                          {INTEREST_STATUS_ORDER.map((st) => (
                            <option key={st} value={st}>
                              Mover a: {INTEREST_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </article>
                    );
                  })}
                  {items.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#DAD3C4] px-3 py-6 text-center text-[11px] text-[#8A8478]">
                      Sin elementos aquí
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white border border-[#E6E1D6]">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[#EFEAE0] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                <th className="px-5 py-3.5">Interés</th>
                <th className="px-4 py-3.5">Formato</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Curiosidad</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EDE4]">
              {filtered.map((item) => {
                const cat = CATEGORY_META[item.category];
                return (
                  <tr key={item.id} className="hover:bg-[#FCFBF8] transition-colors">
                    <td className="px-5 py-3.5 max-w-sm">
                      <div className="font-semibold text-sm text-[#1C1B18]">{item.title}</div>
                      {item.description && (
                        <div className="mt-0.5 text-xs text-[#6B665B] line-clamp-1">
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#4C473E]">
                      {INTEREST_FORMAT_META[item.format].label}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                      >
                        {cat.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">{renderCuriosityDots(item.curiosity)}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onUpdateStatus(item.id, e.target.value as InterestStatus)
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer focus:outline-none ${INTEREST_STATUS_META[item.status].badgeClass}`}
                      >
                        {INTEREST_STATUS_ORDER.map((st) => (
                          <option key={st} value={st} className="bg-white text-[#1C1B18]">
                            {INTEREST_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {item.resourceUrl && (
                          <a
                            href={item.resourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg p-1.5 text-[#3B5387] hover:bg-[#EDF1F8]"
                            title="Abrir recurso"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          className="rounded-lg p-1.5 text-[#7A7468] hover:bg-[#F2EFE8] hover:text-[#1C1B18] cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          className="rounded-lg p-1.5 text-[#7A7468] hover:bg-[#F8ECEC] hover:text-[#9E3B3B] cursor-pointer"
                          title="Eliminar"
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
        </div>
      )}
    </div>
  );
}
