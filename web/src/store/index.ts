import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import carrito from './carritoSlice';
import catalogo from './catalogoSlice';
import sesion from './sesionSlice';

export const store = configureStore({
  reducer: { sesion, carrito, catalogo },
});

export type EstadoApp = ReturnType<typeof store.getState>;
export type DespachoApp = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<DespachoApp>();
export const useAppSelector = useSelector.withTypes<EstadoApp>();
