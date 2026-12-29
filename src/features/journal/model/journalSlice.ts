import { createSlice } from "@reduxjs/toolkit";
import { addResource, emptyResource, type Resource } from "@/shared/store/resource";
import { createApiThunk } from "@/shared/store/thunk";
import { fetchJournal, type JournalData } from "../api/journalApi";

interface JournalState {
  journal: Resource<JournalData>;
}

const initialState: JournalState = { journal: emptyResource() };

export const loadJournal = createApiThunk("journal/loadJournal", (api, _: void, signal) =>
  fetchJournal(api, signal),
);

export const journalSlice = createSlice({
  name: "journal",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addResource(builder, loadJournal, (state) => state.journal);
  },
  selectors: {
    selectJournal: (state) => state.journal,
  },
});

export const { selectJournal } = journalSlice.selectors;
