import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api';
import type { Producto } from '../tipos';
import { store } from '../store';
import { cargarCatalogo } from '../store/catalogoSlice';
import Catalogo from './Catalogo';

const productoEjemplo: Producto = {
  id: 1,
  cooperativaId: 1,
  nombre: 'Dulce de cayote',
  descripcion: 'Frasco 450 g',
  precio: 3500,
  stock: 20,
};

function renderizarCatalogo() {
  return render(
    <Provider store={store}>
      <Catalogo alIrAlCarrito={vi.fn()} />
    </Provider>,
  );
}

beforeEach(() => {
  store.dispatch(cargarCatalogo.fulfilled([], 'reset', { cooperativaId: 1, pagina: 1 }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Catalogo', () => {
  it('informa cuando la carga termina sin productos', async () => {
    vi.spyOn(api, 'productos').mockResolvedValue([]);

    renderizarCatalogo();

    expect(await screen.findByRole('status')).toHaveTextContent('No hay productos para mostrar.');
  });

  it('no muestra el estado vacío mientras se carga', async () => {
    let resolver!: (productos: Producto[]) => void;
    vi.spyOn(api, 'productos').mockImplementation(
      () => new Promise((resolve) => {
        resolver = resolve;
      }),
    );

    renderizarCatalogo();

    expect(await screen.findByText('Cargando…')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    resolver([]);
    expect(await screen.findByRole('status')).toHaveTextContent('No hay productos para mostrar.');
  });

  it('no muestra el estado vacío si la carga falla', async () => {
    vi.spyOn(api, 'productos').mockRejectedValue(new Error('Fallo de red'));

    renderizarCatalogo();

    expect(await screen.findByText('Fallo de red')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('no muestra el estado vacío cuando hay productos', async () => {
    vi.spyOn(api, 'productos').mockResolvedValue([productoEjemplo]);

    renderizarCatalogo();

    expect(await screen.findByRole('heading', { name: 'Dulce de cayote' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });
});
