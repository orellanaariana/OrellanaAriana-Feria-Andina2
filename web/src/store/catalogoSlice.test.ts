import { describe, expect, it } from 'vitest';
import type { Producto } from '../tipos';
import reducer, { cargarCatalogo } from './catalogoSlice';

const productoEjemplo: Producto = {
  id: 1,
  cooperativaId: 1,
  nombre: 'Dulce de cayote',
  descripcion: 'Frasco 450 g',
  precio: 3500,
  stock: 20,
};

describe('catalogoSlice', () => {
  it('maneja estado de carga (pending)', () => {
    const estado = reducer(undefined, cargarCatalogo.pending('req-1', { cooperativaId: 1, pagina: 1 }));
    expect(estado).toEqual({ lista: [], cargando: true, error: null });
  });

  it('maneja estado de éxito (fulfilled)', () => {
    const cargando = reducer(undefined, cargarCatalogo.pending('req-1', { cooperativaId: 1, pagina: 1 }));
    const estado = reducer(cargando, cargarCatalogo.fulfilled([productoEjemplo], 'req-1', { cooperativaId: 1, pagina: 1 }));
    expect(estado).toEqual({ lista: [productoEjemplo], cargando: false, error: null });
  });

  it('maneja estado de error (rejected)', () => {
    const cargando = reducer(undefined, cargarCatalogo.pending('req-1', { cooperativaId: 1, pagina: 1 }));
    const estado = reducer(
      cargando,
      cargarCatalogo.rejected(new Error('Fallo de red'), 'req-1', { cooperativaId: 1, pagina: 1 }),
    );
    expect(estado).toEqual({ lista: [], cargando: false, error: 'Fallo de red' });
  });
});
