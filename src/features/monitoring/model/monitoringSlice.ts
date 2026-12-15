import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Camera, EventPage, MonitoringEvent } from "@/shared/api/types";
import {
  emptyResource,
  finishLoading,
  startLoading,
  stopLoading,
  type Resource,
} from "@/shared/store/resource";
import { createApiThunk } from "@/shared/store/thunk";
import { fetchCameras, fetchEvent, fetchEvents, type EventsQuery } from "../api/eventsApi";

export type EventFilters = Pick<EventsQuery, "cameraId" | "from" | "to" | "onlyUncertain">;

interface MonitoringState {
  filters: EventFilters;
  page: number;
  selectedId: string | null;
  cameras: Resource<Camera[]>;
  events: Resource<EventPage>;
  details: Resource<MonitoringEvent>;
}

const initialFilters: EventFilters = { cameraId: "", from: "", to: "", onlyUncertain: false };

const initialState: MonitoringState = {
  filters: initialFilters,
  page: 1,
  selectedId: null,
  cameras: emptyResource(),
  events: emptyResource(),
  details: emptyResource(),
};

export const loadCameras = createApiThunk("monitoring/loadCameras", (api, _: void, signal) =>
  fetchCameras(api, signal),
);
export const loadEvents = createApiThunk("monitoring/loadEvents", fetchEvents);
export const loadEvent = createApiThunk("monitoring/loadEvent", fetchEvent);

export const monitoringSlice = createSlice({
  name: "monitoring",
  initialState,
  reducers: {
    filtersChanged(state, { payload }: PayloadAction<Partial<EventFilters>>) {
      Object.assign(state.filters, payload);
      state.page = 1;
    },
    filtersReset(state) {
      state.filters = initialFilters;
      state.page = 1;
    },
    pageChanged(state, { payload }: PayloadAction<number>) {
      state.page = payload;
    },
    eventSelected(state, { payload }: PayloadAction<string>) {
      if (state.selectedId === payload) return;
      state.selectedId = payload;
      state.details = emptyResource();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCameras.pending, (state, { meta }) => {
        startLoading(state.cameras, meta.requestId);
      })
      .addCase(loadCameras.fulfilled, (state, { meta, payload }) => {
        finishLoading(state.cameras, meta.requestId, payload);
      })
      .addCase(loadCameras.rejected, (state, { meta, payload }) => {
        stopLoading(state.cameras, meta.requestId, payload);
      })
      .addCase(loadEvents.pending, (state, { meta }) => {
        startLoading(state.events, meta.requestId);
      })
      .addCase(loadEvents.fulfilled, (state, { meta, payload }) => {
        finishLoading(state.events, meta.requestId, payload);
      })
      .addCase(loadEvents.rejected, (state, { meta, payload }) => {
        stopLoading(state.events, meta.requestId, payload);
      })
      .addCase(loadEvent.pending, (state, { meta }) => {
        startLoading(state.details, meta.requestId);
      })
      .addCase(loadEvent.fulfilled, (state, { meta, payload }) => {
        finishLoading(state.details, meta.requestId, payload);
      })
      .addCase(loadEvent.rejected, (state, { meta, payload }) => {
        stopLoading(state.details, meta.requestId, payload);
      });
  },
  selectors: {
    selectFilters: (state) => state.filters,
    selectPage: (state) => state.page,
    selectSelectedId: (state) => state.selectedId,
    selectCameras: (state) => state.cameras,
    selectEvents: (state) => state.events,
    selectDetails: (state) => state.details,
  },
});

export const { filtersChanged, filtersReset, pageChanged, eventSelected } = monitoringSlice.actions;
export const {
  selectFilters,
  selectPage,
  selectSelectedId,
  selectCameras,
  selectEvents,
  selectDetails,
} = monitoringSlice.selectors;
