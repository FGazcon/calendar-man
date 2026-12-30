import { useEffect, useState, type FormEvent } from 'react';
import type { Category, Interest, InterestFormat, InterestStatus, ResourceLink } from '../../types';
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  INTEREST_FORMAT_META,
  INTEREST_FORMAT_OPTIONS,
  INTEREST_STATUS_META,
  INTEREST_STATUS_ORDER,
} from '../../lib/constants';
import { getInterestLinks } from '../../lib/links';
import { Modal } from '../ui/Modal';
import { LinksEditor } from '../ui/LinksEditor';

export interface InterestFormValues {
  title: string;
  description: string;
  format: InterestFormat;
  category: Category;
  status: InterestStatus;
  curiosity: 1 | 2 | 3;
  links: ResourceLink[];
  notes: string;
  reminder: string;
  tags: string[];
}

interface InterestModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: InterestFormValues) => void;
  initial?: Interest | null;
  defaultStatus?: InterestStatus;
}

const inputCls =
  'w-full border border-[#3A404B] bg-[#16181C] px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none transition-colors';
const labelCls =
  'block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E] mb-1.5';

export function InterestModal({
  open,
  onClose,
  onSave,
  initial,
  defaultStatus = 'en_lista',
}: InterestModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<InterestFormat>('tema');
  const [category, setCategory] = useState<Category>('personal');
  const [status, setStatus] = useState<InterestStatus>(defaultStatus);
  const [curiosity, setCuriosity] = useState<1 | 2 | 3>(2);
  const [links, setLinks] = useState<ResourceLink[]>([]);
  const [notes, setNotes] = useState('');
  const [reminder, setReminder] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setFormat(initial.format);
      setCategory(initial.category);
      setStatus(initial.status);
      setCuriosity(initial.curiosity);
      setLinks(getInterestLinks(initial));
      setNotes(initial.notes ?? '');
      setReminder(initial.reminder ?? '');
      setTagsRaw(initial.tags.join(', '));
    } else {
      setTitle('');
      setDescription('');
      setFormat('tema');
      setCategory('personal');
      setStatus(defaultStatus);
      setCuriosity(2);
      setLinks([]);
      setNotes('');
      setReminder('');
      setTagsRaw('');
    }
  }, [open, initial, defaultStatus]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      title: title.trim(),
      description: description.trim(),
      format,
      category,
      status,
      curiosity,
      links,
      notes: notes.trim(),
      reminder: reminder.trim(),
      tags,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar interés' : 'Nuevo interés'}
      subtitle="Registra temas, habilidades, libros o cursos que quieras explorar."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Título *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Cerámica en torno, Docker en AWS..."
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Descripción breve</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Qué te atrae de esto o qué te gustaría aprender..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className={labelCls}>Formato</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as InterestFormat)}
              className={inputCls}
            >
              {INTEREST_FORMAT_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {INTEREST_FORMAT_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={inputCls}
            >
              {CATEGORY_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InterestStatus)}
              className={inputCls}
            >
              {INTEREST_STATUS_ORDER.map((key) => (
                <option key={key} value={key}>
                  {INTEREST_STATUS_META[key].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label className={labelCls}>Curiosidad</label>
            <div className="flex items-center border border-[#2F333B] bg-[#16181C] p-0.5">
              {([1, 2, 3] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setCuriosity(level)}
                  className={`flex-1 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    curiosity === level
                      ? 'bg-[#323742] text-[#F4F4F5]'
                      : 'text-[#8B929E] hover:text-[#D4D4D8]'
                  }`}
                >
                  {level === 1 ? 'Ligera' : level === 2 ? 'Alta' : 'Muy alta'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Etiquetas (coma)</label>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="ui, lectura, cloud"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Mensaje o recordatorio (opcional)</label>
          <input
            type="text"
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
            placeholder="Ej: Revisar próxima fecha del taller o novedad del tema"
            className={inputCls}
          />
        </div>

        <LinksEditor links={links} onChange={setLinks} />

        <div>
          <label className={labelCls}>Notas</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Apuntes sueltos o próximos pasos..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#2F333B]">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#3A404B] bg-[#252830] px-4 py-2 text-xs font-medium text-[#D4D4D8] hover:border-[#545B6A] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="bg-[#F4F4F5] px-5 py-2 text-xs font-semibold text-[#141518] hover:bg-white transition-colors cursor-pointer"
          >
            {initial ? 'Guardar cambios' : 'Guardar interés'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
