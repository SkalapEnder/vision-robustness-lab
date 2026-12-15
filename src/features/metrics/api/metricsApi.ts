import type { ApiClient } from "@/shared/api/client";
import type { MetricsSummary, RobustnessReport } from "@/shared/api/types";

export const fetchSummary = (api: ApiClient, signal: AbortSignal) =>
  api.get<MetricsSummary>("/metrics/summary", { signal });

export const fetchRobustness = (api: ApiClient, signal: AbortSignal) =>
  api.get<RobustnessReport>("/metrics/robustness", { signal });
