import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../api';
import type { Producto } from '../tipos';

export interface EstadoCatalogo {
  lista: Producto[];
  cargando: boolean;
  error: string | null;
}

const estadoInicial: EstadoCatalogo = { lista: [], cargando: false, error: null };

export interface ParametrosCatalogo {
  cooperativaId: number;
  pagina?: number;
  buscar?: string;
}

export const cargarCatalogo = createAsyncThunk(
  'catalogo/cargar',
  ({ cooperativaId, pagina = 1, buscar }: ParametrosCatalogo) => api.productos(cooperativaId, pagina, buscar),
);

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.lista = accion.payload;
      })
      .addCase(cargarCatalogo.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.error.message ?? 'No se pudieron cargar los productos';
      });
  },
});

export default catalogoSlice.reducer;
