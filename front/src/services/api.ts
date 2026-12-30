/**
 * Cliente HTTP preparado para la futura integración con el backend REST
 * hosteado en Render / AWS y persistido en MongoDB Atlas.
 *
 * Contratos sugeridos para el backend:
 * - GET    /api/commitments?year=2027
 * - POST   /api/commitments
 * - PATCH  /api/commitments/:id
 * - DELETE /api/commitments/:id
 * - GET    /api/interests?year=2027
 * - POST   /api/interests
 * - PATCH  /api/interests/:id
 * - DELETE /api/interests/:id
 * - GET    /api/habits?year=2027
 * - POST   /api/habits
 * - PATCH  /api/habits/:id
 * - PUT    /api/habits/:id/logs/:dateKey
 * - DELETE /api/habits/:id
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  dataSource: (import.meta.env.VITE_DATA_SOURCE ?? 'local') as 'local' | 'api',
};

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al comunicarse con la API`);
  }

  return (await response.json()) as T;
}
