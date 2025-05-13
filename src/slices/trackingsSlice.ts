import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

import { getMealCategories } from "../services/meals.service";
import {
  addNewTrackingEntry,
  getTrackings,
} from "../services/trackings.service";
import { MealCategory } from "../types/meals.type";
import { NewEntryBody, Trackings } from "../types/trackings.type";
import { RootState } from "../utils/store";

export interface TrackingsState {
  trackings: Trackings | null;
}

const initialState: TrackingsState = {
  trackings: null,
};

export const getTrackingsAction = createAsyncThunk(
  "trackings/getTrackingsAction",
  async (_, thunkAPI) => {
    const state = thunkAPI.getState() as RootState;

    const { accessToken } = state.auth;

    if (accessToken) {
      const trackings = await getTrackings(accessToken);

      return trackings;
    }
  },
);

export const addNewTrackingEntryAction = createAsyncThunk(
  "trackings/addNewTrackingEntryAction",
  async (body: Omit<NewEntryBody, "userId">, thunkAPI) => {
    const state = thunkAPI.getState() as RootState;

    const { accessToken } = state.auth;

    if (accessToken) {
      const result = await addNewTrackingEntry(body, accessToken);
      await thunkAPI.dispatch(getTrackingsAction()).unwrap();

      return result;
    }
  },
);

export const trackingsSlice = createSlice({
  name: "trackings",
  initialState,
  reducers: {
    resetState: () => initialState,
  },
  extraReducers: (builder) => {
    builder.addCase(getTrackingsAction.fulfilled, (state, action) => {
      const trackings = action.payload;
      if (trackings) {
        state.trackings = trackings;
      }
    });
  },
});

/**
 * Action exports
 */
export const { resetState } = trackingsSlice.actions;

/**
 * Selectors
 */

export const selectTrackings = (state: RootState) => state.trackings.trackings;

/**
 * Reducer export
 */
export default trackingsSlice.reducer;
