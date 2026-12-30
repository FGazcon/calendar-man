# Calendar Man — Frontend

Aplicación web personal de seguimiento anual de **compromisos**, **intereses** y **hábitos** (buenos y malos), inspirada en las resoluciones de año nuevo.

## Stack

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4**
- **lucide-react**

## Módulos incluidos (v1)

1. **Resumen**: panel diario con progreso del ciclo anual, métricas rápidas, check-in de hábitos de hoy, compromisos prioritarios con el siguiente paso accionable y pulso de constancia semanal.
2. **Compromisos**: vista maestro-detalle para crear y editar metas anuales con una lista ordenada de **sub-metas paso a paso** (marcar, reordenar, editar inline, eliminar y agregar).
3. **Intereses**: biblioteca de cosas por aprender o explorar con vista **Tablero** y **Lista**, nivel de curiosidad, formato, etiquetas y enlace a recursos.
4. **Hábitos**: seguimiento de hábitos **buenos** (construir) y **malos** (evitar) con matriz semanal navegable, rachas y calendario mensual interactivo.

## Ejecución local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Preparación para Backend (MongoDB Atlas + Render / AWS)

Por defecto los datos se guardan en `localStorage` desde [`src/services/storage.ts`](src/services/storage.ts), con respaldo exportable en JSON desde el menú lateral.

Cuando el servidor REST esté disponible:

1. Copia `.env.example` a `.env` y define `VITE_API_URL`.
2. Reemplaza la capa de persistencia usando el cliente base preparado en [`src/services/api.ts`](src/services/api.ts).
