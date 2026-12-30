import type {
  AccentColor,
  Category,
  CommitmentStatus,
  InterestFormat,
  InterestStatus,
  Priority,
} from '../types';

/**
 * Paleta sobria: monocromo oscuro + verde claro apagado (aprobado / avance)
 * + rojo apagado (fallo / alerta). Mantenemos las claves existentes para
 * compatibilidad con datos guardados en localStorage y futura DB MongoDB.
 */
const NEUTRAL_BADGE = {
  badgeClass: 'bg-[#22252B] text-[#C4C9D2] border-[#353A44]',
  dotClass: 'bg-[#8B929E]',
};

export const CATEGORY_META: Record<
  Category,
  { label: string; badgeClass: string; dotClass: string }
> = {
  salud: { label: 'Salud', ...NEUTRAL_BADGE },
  carrera: { label: 'Carrera', ...NEUTRAL_BADGE },
  finanzas: { label: 'Finanzas', ...NEUTRAL_BADGE },
  creatividad: { label: 'Creatividad', ...NEUTRAL_BADGE },
  relaciones: { label: 'Relaciones', ...NEUTRAL_BADGE },
  personal: { label: 'Personal', ...NEUTRAL_BADGE },
  tecnologia: { label: 'Tecnología', ...NEUTRAL_BADGE },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; className: string }
> = {
  alta: {
    label: 'Alta',
    className: 'bg-[#2A1C1C] text-[#D89999] border-[#573636]',
  },
  media: {
    label: 'Media',
    className: 'bg-[#22252B] text-[#E4E4E7] border-[#3A3F4A]',
  },
  baja: {
    label: 'Baja',
    className: 'bg-[#1C1E23] text-[#8B929E] border-[#2F333B]',
  },
};

export const ACCENT_COLORS: Record<
  AccentColor,
  { label: string; solid: string; soft: string; bar: string; ring: string }
> = {
  spruce: {
    label: 'Verde suave',
    solid: '#8DC2A1',
    soft: '#1B2A22',
    bar: 'bg-[#8DC2A1]',
    ring: 'ring-[#8DC2A1]',
  },
  slate: {
    label: 'Monocromo',
    solid: '#D4D4D8',
    soft: '#22252B',
    bar: 'bg-[#D4D4D8]',
    ring: 'ring-[#D4D4D8]',
  },
  cobalt: {
    label: 'Acero',
    solid: '#A8B0BC',
    soft: '#22252B',
    bar: 'bg-[#A8B0BC]',
    ring: 'ring-[#A8B0BC]',
  },
  amber: {
    label: 'Grafito',
    solid: '#8B929E',
    soft: '#1E2026',
    bar: 'bg-[#8B929E]',
    ring: 'ring-[#8B929E]',
  },
  terracotta: {
    label: 'Rojo suave',
    solid: '#C47878',
    soft: '#2A1C1C',
    bar: 'bg-[#C47878]',
    ring: 'ring-[#C47878]',
  },
  plum: {
    label: 'Plata',
    solid: '#CBD0D8',
    soft: '#22252B',
    bar: 'bg-[#CBD0D8]',
    ring: 'ring-[#CBD0D8]',
  },
};

export const COMMITMENT_STATUS_META: Record<
  CommitmentStatus,
  { label: string; badgeClass: string }
> = {
  en_curso: {
    label: 'En curso',
    badgeClass: 'bg-[#22252B] text-[#E4E4E7] border-[#3A3F4A]',
  },
  completado: {
    label: 'Completado',
    badgeClass: 'bg-[#1B2A22] text-[#A9D6B9] border-[#345242]',
  },
  pausado: {
    label: 'Pausado',
    badgeClass: 'bg-[#1C1E23] text-[#8B929E] border-[#2F333B]',
  },
};

export const INTEREST_STATUS_META: Record<
  InterestStatus,
  { label: string; shortLabel: string; description: string; badgeClass: string; headerAccent: string }
> = {
  en_lista: {
    label: 'En lista',
    shortLabel: 'En lista',
    description: 'Ideas pendientes por explorar',
    badgeClass: 'bg-[#1E2026] text-[#B4B9C2] border-[#323640]',
    headerAccent: 'bg-[#6E7582]',
  },
  explorando: {
    label: 'Explorando',
    shortLabel: 'Explorando',
    description: 'Aprendiendo activamente',
    badgeClass: 'bg-[#262930] text-[#E4E4E7] border-[#3E434E]',
    headerAccent: 'bg-[#D4D4D8]',
  },
  pausado: {
    label: 'Pausado',
    shortLabel: 'Pausado',
    description: 'Guardado para retomar luego',
    badgeClass: 'bg-[#2A1C1C] text-[#D89999] border-[#573636]',
    headerAccent: 'bg-[#C47878]',
  },
  dominado: {
    label: 'Integrado',
    shortLabel: 'Integrado',
    description: 'Completado o dominado',
    badgeClass: 'bg-[#1B2A22] text-[#A9D6B9] border-[#345242]',
    headerAccent: 'bg-[#8DC2A1]',
  },
};

export const INTEREST_FORMAT_META: Record<
  InterestFormat,
  { label: string }
> = {
  curso: { label: 'Curso' },
  libro: { label: 'Libro' },
  habilidad: { label: 'Habilidad' },
  proyecto: { label: 'Proyecto' },
  tema: { label: 'Tema' },
  otro: { label: 'Otro' },
};

export const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as Category[];
export const ACCENT_OPTIONS: AccentColor[] = ['spruce', 'slate', 'cobalt', 'terracotta'];
export const INTEREST_STATUS_ORDER: InterestStatus[] = [
  'en_lista',
  'explorando',
  'pausado',
  'dominado',
];
export const INTEREST_FORMAT_OPTIONS = Object.keys(INTEREST_FORMAT_META) as InterestFormat[];
