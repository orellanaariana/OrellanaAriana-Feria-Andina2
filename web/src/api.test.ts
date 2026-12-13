import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api.productos', () => {
  it('codifica el término de búsqueda como parámetro de la URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.productos(2, 3, '  dulce & cayote  ');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/productos?cooperativaId=2&pagina=3&buscar=dulce+%26+cayote',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('omite una búsqueda vacía', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.productos(1, 1, '   ');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/productos?cooperativaId=1&pagina=1',
      expect.objectContaining({ method: 'GET' }),
    );
  });
});
