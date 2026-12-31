import { useState } from 'react';
import {
  Bell,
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
import { getInterestLinks } from '../../lib/links';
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

  const renderCuriosityBars = (level: 1 | 2 | 3) => (
    <span
      className="inline-flex items-center gap-0.5"
      title={`Curiosidad: ${level === 1 ? 'Ligera' : level === 2 ? 'Alta' : 'Muy alta'}`}
    >
      {[1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={`h-2.5 w-1 ${dot <= level ? 'bg-[#D4D4D8]' : 'bg-[#353A44]'}`}
        />
      ))}
    </span>
  );

  return (
    <div className="space-y-6">
      <header className="animate-band">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8B929E] mb-2.5 flex items-center gap-2.5">
              <span className="text-[#8DC2A1] font-semibold">03</span>
              <span className="h-px w-6 bg-[#414652]" />
              <span>Intereses</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F2F2F0] tracking-[-0.04em] leading-none">
              Intereses
            </h1>
            <p className="mt-2.5 text-xs text-[#8B929E]">
              Temas, habilidades, libros y cursos por descubrir con notas, links y recordatorios.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenNew('en_lista')}
            className="swiss-btn-primary inline-flex items-center justify-center gap-2 bg-[#F2F2F0] px-4 py-2.5 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nuevo interés
          </button>
        </div>
        <div className="h-px w-full bg-[#3A404B] animate-rule" />
      </header>

      {/* Controles */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between animate-band stagger-1">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7582]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tema, libro o etiqueta..."
              className="w-full border border-[#2F333B] bg-[#181A1F] pl-8 pr-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
            />
          </div>
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as 'todos' | InterestFormat)}
            className="border border-[#2F333B] bg-[#181A1F] px-3 py-2 text-xs text-[#D4D4D8] focus:border-[#6E7582] focus:outline-none"
          >
            <option value="todos">Todos los formatos</option>
            {INTEREST_FORMAT_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {INTEREST_FORMAT_META[key].label}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center border border-[#2F333B] bg-[#181A1F] p-0.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'board'
                ? 'bg-[#2E323C] text-[#F4F4F5]'
                : 'text-[#8B929E] hover:text-[#D4D4D8]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Tablero
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#2E323C] text-[#F4F4F5]'
                : 'text-[#8B929E] hover:text-[#D4D4D8]'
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
          icon={<Compass className="h-5 w-5" />}
          title="Tu biblioteca de intereses está vacía"
          description="Anota esas cosas que te generan curiosidad para no perderlas entre pendientes diarios."
          action={
            <button
              type="button"
              onClick={() => onOpenNew('en_lista')}
              className="inline-flex items-center gap-2 bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Agregar primer interés
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="Sin coincidencias"
          description="No encontramos intereses que coincidan con tu búsqueda o formato seleccionado."
        />
      ) : viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start animate-band stagger-2">
          {INTEREST_STATUS_ORDER.map((status) => {
            const meta = INTEREST_STATUS_META[status];
            const items = filtered.filter((i) => i.status === status);
            return (
              <section
                key={status}
                className="bg-[#181A1F]/95 border border-[#2F333B] flex flex-col min-h-[220px]"
              >
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#2B2F37] bg-[#1E2026]">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 ${meta.headerAccent}`} />
                    <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D4D4D8]">
                      {meta.label}
                    </h2>
                    <span className="font-mono text-[10px] text-[#8B929E] tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenNew(status)}
                    title={`Añadir en ${meta.label}`}
                    className="p-1 text-[#8B929E] hover:bg-[#2C3039] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="p-3 space-y-2.5 flex-1">
                  {items.map((item) => {
                    const cat = CATEGORY_META[item.category];
                    return (
                      <article
                        key={item.id}
                        className="group bg-[#21242A] border border-[#2F333B] p-3.5 hover:border-[#545B6A] transition-colors space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${cat.badgeClass}`}
                          >
                            {cat.label}
                          </span>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => onOpenEdit(item)}
                              aria-label="Editar interés"
                              className="p-1 text-[#8B929E] hover:bg-[#313641] hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item)}
                              aria-label="Eliminar interés"
                              className="p-1 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-[#F4F4F5] leading-snug">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#A4AAB5] line-clamp-3">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {item.reminder && (
                          <div className="flex items-start gap-1.5 border border-[#353A44] bg-[#181A1F] px-2.5 py-1.5 font-mono text-[10px] text-[#B4B9C2]">
                            <Bell className="h-3 w-3 shrink-0 mt-0.5 text-[#8B929E]" />
                            <span className="leading-snug">{item.reminder}</span>
                          </div>
                        )}

                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="font-mono text-[10px] bg-[#2B2F38] border border-[#383D48] px-1.5 py-0.5 text-[#B4B9C2]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {(() => {
                          const itemLinks = getInterestLinks(item);
                          if (itemLinks.length === 0) return null;
                          return (
                            <div className="flex flex-wrap gap-1.5">
                              {itemLinks.map((link) => (
                                <a
                                  key={link.id}
                                  href={link.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 border border-[#353A44] bg-[#1A1C21] px-2 py-1 font-mono text-[10px] text-[#D4D4D8] hover:border-[#6E7582] hover:text-white transition-colors"
                                >
                                  <ExternalLink className="h-2.5 w-2.5 text-[#8B929E]" />
                                  <span className="truncate max-w-[140px]">{link.label}</span>
                                </a>
                              ))}
                            </div>
                          );
                        })()}

                        <div className="pt-2 border-t border-[#313641] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-[#8B929E]">
                            <span>{INTEREST_FORMAT_META[item.format].label}</span>
                            {renderCuriosityBars(item.curiosity)}
                          </div>
                        </div>

                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateStatus(item.id, e.target.value as InterestStatus)
                          }
                          aria-label="Cambiar estado"
                          className="w-full border border-[#2F333B] bg-[#16181C] px-2 py-1 font-mono text-[10px] text-[#B4B9C2] focus:border-[#6E7582] focus:outline-none cursor-pointer"
                        >
                          {INTEREST_STATUS_ORDER.map((st) => (
                            <option key={st} value={st}>
                              → {INTEREST_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </article>
                    );
                  })}
                  {items.length === 0 && (
                    <div className="border border-dashed border-[#2F333B] px-3 py-6 text-center font-mono text-[10px] uppercase tracking-wider text-[#6E7582]">
                      Vacío
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#1C1E23]/95 border border-[#2F333B] animate-band stagger-2">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[#2F333B] bg-[#181A1F] font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
                <th className="px-5 py-3">Interés</th>
                <th className="px-4 py-3">Formato</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Curiosidad</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2F37]">
              {filtered.map((item) => {
                const cat = CATEGORY_META[item.category];
                return (
                  <tr key={item.id} className="hover:bg-[#24272E] transition-colors">
                    <td className="px-5 py-3.5 max-w-sm">
                      <div className="font-semibold text-sm text-[#F4F4F5]">{item.title}</div>
                      {item.reminder ? (
                        <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#B4B9C2]">
                          <Bell className="h-3 w-3 shrink-0" />
                          <span className="truncate">{item.reminder}</span>
                        </div>
                      ) : (
                        item.description && (
                          <div className="mt-0.5 text-xs text-[#8B929E] line-clamp-1">
                            {item.description}
                          </div>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#B4B9C2]">
                      {INTEREST_FORMAT_META[item.format].label}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${cat.badgeClass}`}
                      >
                        {cat.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">{renderCuriosityBars(item.curiosity)}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onUpdateStatus(item.id, e.target.value as InterestStatus)
                        }
                        className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer focus:outline-none ${INTEREST_STATUS_META[item.status].badgeClass}`}
                      >
                        {INTEREST_STATUS_ORDER.map((st) => (
                          <option key={st} value={st} className="bg-[#1C1E23] text-[#F4F4F5]">
                            {INTEREST_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {getInterestLinks(item).slice(0, 2).map((link) => (
                          <a
                            key={link.id}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 border border-[#353A44] bg-[#22252B] px-2 py-1 font-mono text-[10px] text-[#D4D4D8] hover:border-[#6E7582] hover:text-white"
                            title={link.url}
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span className="max-w-[90px] truncate">{link.label}</span>
                          </a>
                        ))}
                        <button
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          className="p-1.5 text-[#8B929E] hover:bg-[#313641] hover:text-white cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          className="p-1.5 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] cursor-pointer"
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
