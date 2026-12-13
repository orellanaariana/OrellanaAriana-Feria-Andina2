// Tests HTTP con Supertest para GET /api/productos usando mock del pool de PostgreSQL.
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const queryMock = vi.fn();

vi.mock('../src/db.js', () => ({
  pool: {
    query: queryMock,
  },
}));

const { app } = await import('../src/app.js');

describe('GET /api/productos (Supertest)', () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it('filtra por cooperativaId obligatorio, pagina de a 20 y devuelve columnas del contrato', async () => {
    queryMock.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          cooperativa_id: 1,
          nombre: 'Dulce de cayote',
          descripcion: 'Frasco 450 g',
          precio: '3500.00',
          stock: 20,
        },
      ],
    });

    const respuesta = await request(app).get('/api/productos?cooperativaId=1&pagina=2');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      {
        id: 1,
        cooperativaId: 1,
        nombre: 'Dulce de cayote',
        descripcion: 'Frasco 450 g',
        precio: 3500,
        stock: 20,
      },
    ]);
    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain('SELECT id, cooperativa_id, nombre, descripcion, precio, stock FROM productos');
    expect(sql).toContain('cooperativa_id = $1');
    expect(sql).toContain('LIMIT $2 OFFSET $3');
    expect(params).toEqual([1, 20, 20, null]);
  });

  it('filtra por nombre sin distinguir mayúsculas y trata comodines como texto', async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: 1, buscar: ' cayote_%! ' });

    expect(respuesta.status).toBe(200);
    const [sql, params] = queryMock.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("nombre ILIKE $4 ESCAPE '!'");
    expect(params).toEqual([1, 20, 0, '%cayote!_!%!!%']);
  });

  it('responde 400 con { error } cuando falta cooperativaId', async () => {
    const respuesta = await request(app).get('/api/productos');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId es obligatorio' });
    expect(queryMock).not.toHaveBeenCalled();
  });

  it('responde 400 con { error } cuando cooperativaId, pagina o buscar son inválidos', async () => {
    const coopInvalida = await request(app).get('/api/productos?cooperativaId=abc');
    expect(coopInvalida.status).toBe(400);
    expect(coopInvalida.body).toEqual({ error: 'cooperativaId inválido' });

    const paginaCero = await request(app).get('/api/productos?cooperativaId=1&pagina=0');
    expect(paginaCero.status).toBe(400);
    expect(paginaCero.body).toEqual({ error: 'pagina inválida' });

    const busquedaLarga = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: 1, buscar: 'a'.repeat(101) });
    expect(busquedaLarga.status).toBe(400);
    expect(busquedaLarga.body).toEqual({ error: 'buscar inválido' });

    expect(queryMock).not.toHaveBeenCalled();
  });
});
