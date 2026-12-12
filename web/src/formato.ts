const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });

export function enPesos(monto: number): string {
  return pesos.format(monto);
}

export function fecha(iso: string): string {
  return new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
}

// Provisorio: la API todavía no tiene GET /api/cooperativas (ver README, tareas pendientes).
export const COOPERATIVAS: Record<number, string> = {
  1: 'Manos de la Quebrada',
  2: 'Tejedoras de la Puna',
};

export const LISTA_COOPERATIVAS = Object.entries(COOPERATIVAS).map(([id, nombre]) => ({
  id: Number(id),
  nombre,
}));

export function nombreCooperativa(id: number): string {
  return COOPERATIVAS[id] ?? `Cooperativa ${id}`;
}
