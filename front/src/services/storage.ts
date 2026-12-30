import type { AppData } from '../types';
import { createSeedData } from './seedData';

const STORAGE_KEY = 'calendar_man_data_v1';

/**
 * Capa de persistencia desacoplada.
 * Actualmente usa localStorage para el frontend standalone.
 * Cuando el backend (Render / AWS + MongoDB Atlas) esté listo,
 * los métodos de `apiClient` en `src/services/api.ts` reemplazarán estas llamadas.
 */
export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveAppData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (
      !Array.isArray(parsed.commitments) ||
      !Array.isArray(parsed.interests) ||
      !Array.isArray(parsed.habits)
    ) {
      const seed = createSeedData();
      saveAppData(seed);
      return seed;
    }
    return {
      activeYear: typeof parsed.activeYear === 'number' ? parsed.activeYear : 2027,
      commitments: parsed.commitments,
      interests: parsed.interests,
      habits: parsed.habits,
    };
  } catch {
    return createSeedData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Silencioso en caso de almacenamiento lleno o restringido
  }
}

export function resetToSeedData(): AppData {
  const seed = createSeedData();
  saveAppData(seed);
  return seed;
}

export function exportAppDataJson(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `calendar-man-respaldo-${data.activeYear}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
