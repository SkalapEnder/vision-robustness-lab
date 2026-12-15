import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { MetricsSummary, RobustnessReport } from "@/shared/api/types";
import {
  emptyResource,
  finishLoading,
  startLoading,
  stopLoading,
  type Resource,
} from "@/shared/store/resource";
import { createApiThunk } from "@/shared/store/thunk";
import { fetchRobustness, fetchSummary } from "../api/metricsApi";
import { buildRobustnessRows } from "./robustnessMap";

interface MetricsState {
  severity: number;
  summary: Resource<MetricsSummary>;
  robustness: Resource<RobustnessReport>;
}

const initialState: MetricsState = {
  severity: 3,
  summary: emptyResource(),
  robustness: emptyResource(),
};

export const loadSummary = createApiThunk("metrics/loadSummary", (api, _: void, signal) =>
  fetchSummary(api, signal),
);
export const loadRobustness = createApiThunk("metrics/loadRobustness", (api, _: void, signal) =>
  fetchRobustness(api, signal),
);

export const metricsSlice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    severityChanged(state, { payload }: PayloadAction<number>) {
      state.severity = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSummary.pending, (state, { meta }) => {
        startLoading(state.summary, meta.requestId);
      })
      .addCase(loadSummary.fulfilled, (state, { meta, payload }) => {
        finishLoading(state.summary, meta.requestId, payload);
      })
      .addCase(loadSummary.rejected, (state, { meta, payload }) => {
        stopLoading(state.summary, meta.requestId, payload);
      })
      .addCase(loadRobustness.pending, (state, { meta }) => {
        startLoading(state.robustness, meta.requestId);
      })
      .addCase(loadRobustness.fulfilled, (state, { meta, payload }) => {
        finishLoading(state.robustness, meta.requestId, payload);
      })
      .addCase(loadRobustness.rejected, (state, { meta, payload }) => {
        stopLoading(state.robustness, meta.requestId, payload);
      });
  },
  selectors: {
    selectSeverity: (state) => state.severity,
    selectSummary: (state) => state.summary,
    selectRobustness: (state) => state.robustness,
    selectRobustnessRows: createSelector(
      [(state: MetricsState) => state.robustness.data, (state: MetricsState) => state.severity],
      (report, severity) => report && buildRobustnessRows(report, severity),
    ),
  },
});

export const { severityChanged } = metricsSlice.actions;
export const { selectSeverity, selectSummary, selectRobustness, selectRobustnessRows } =
  metricsSlice.selectors;
