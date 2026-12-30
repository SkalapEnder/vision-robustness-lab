import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { loadJournal, selectJournal } from "../model/journalSlice";

/** Загружает журнал при открытии страницы. Дальше он обновляется только по кнопке. */
export function useJournal() {
  const dispatch = useAppDispatch();
  const journal = useSelector(selectJournal);

  useEffect(() => {
    const request = dispatch(loadJournal());
    return () => request.abort();
  }, [dispatch]);

  const reload = useCallback(() => void dispatch(loadJournal()), [dispatch]);

  return { journal, reload };
}
