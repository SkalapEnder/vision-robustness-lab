import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { loadEvent, selectDetails, selectSelectedId } from "../model/monitoringSlice";

export function useEventDetails() {
  const dispatch = useAppDispatch();
  const selectedId = useSelector(selectSelectedId);
  const details = useSelector(selectDetails);

  useEffect(() => {
    if (!selectedId) return;
    const request = dispatch(loadEvent(selectedId));
    return () => request.abort();
  }, [dispatch, selectedId]);

  const retry = useCallback(() => {
    if (selectedId) dispatch(loadEvent(selectedId));
  }, [dispatch, selectedId]);

  return { selectedId, details, retry };
}
