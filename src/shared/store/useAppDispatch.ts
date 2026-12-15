import { useDispatch } from "react-redux";
import type { AppDispatch } from "./thunk";

// Отдельный файл: thunk.ts попадает и в серверный код, где хуков react-redux нет.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
