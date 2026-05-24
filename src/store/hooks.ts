import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";

import type { AppDispatch, RootState } from "./index";

// Usar SIEMPRE estos hooks en lugar de los genéricos de react-redux
// El tipado de TypeScript funciona automáticamente en toda la app

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
