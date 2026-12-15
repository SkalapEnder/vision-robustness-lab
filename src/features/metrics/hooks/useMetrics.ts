import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import {
  loadRobustness,
  loadSummary,
  selectRobustness,
  selectSummary,
} from "../model/metricsSlice";

export function useMetrics() {
  const dispatch = useAppDispatch();
  const summary = useSelector(selectSummary);
  const robustness = useSelector(selectRobustness);

  useEffect(() => {
    const requests = [dispatch(loadSummary()), dispatch(loadRobustness())];
    return () => requests.forEach((request) => request.abort());
  }, [dispatch]);

  const retrySummary = useCallback(() => void dispatch(loadSummary()), [dispatch]);
  const retryRobustness = useCallback(() => void dispatch(loadRobustness()), [dispatch]);

  return { summary, robustness, retrySummary, retryRobustness };
}
