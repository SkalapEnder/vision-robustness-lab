import { useCallback, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useInterval } from "@/shared/hooks/useInterval";
import { usePreferences } from "@/shared/preferences/PreferencesContext";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import {
  loadCameras,
  loadEvents,
  selectCameras,
  selectEvents,
  selectFilters,
  selectPage,
} from "../model/monitoringSlice";

const FILTER_DELAY_MS = 300;

/** Загружает ленту при смене фильтров, страницы или размера и обновляет её по таймеру. */
export function useEventsFeed() {
  const dispatch = useAppDispatch();
  const filters = useDebounce(useSelector(selectFilters), FILTER_DELAY_MS);
  const page = useSelector(selectPage);
  const events = useSelector(selectEvents);
  const cameras = useSelector(selectCameras);
  const { eventsPerPage, refreshSeconds } = usePreferences();
  const abortRef = useRef<() => void>(undefined);

  const reload = useCallback(() => {
    abortRef.current?.();
    const request = dispatch(loadEvents({ ...filters, page, size: eventsPerPage }));
    abortRef.current = () => request.abort();
  }, [dispatch, filters, page, eventsPerPage]);

  useEffect(() => {
    reload();
    return () => abortRef.current?.();
  }, [reload]);

  useEffect(() => {
    const request = dispatch(loadCameras());
    return () => request.abort();
  }, [dispatch]);

  useInterval(reload, refreshSeconds > 0 ? refreshSeconds * 1000 : null);

  const retry = useCallback(() => {
    reload();
    dispatch(loadCameras());
  }, [dispatch, reload]);

  return { events, cameras, retry };
}
