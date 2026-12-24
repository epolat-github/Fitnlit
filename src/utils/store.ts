import {
  Action,
  AnyAction,
  combineReducers,
  configureStore,
  ThunkAction,
} from "@reduxjs/toolkit";

import appStateReducer from "../slices/appStateSlice";
import authReducer, { resetState } from "../slices/authSlice";
import goalsReducer from "../slices/goalsSlice";
import mealsReducer from "../slices/mealsSlice";
import programsReducer from "../slices/programsSlice";
import trackingsReducer from "../slices/trackingsSlice";
import workoutsReducer from "../slices/workoutsSlice";
// import configReducer from "../slices/configSlice";
// import dataReducer from "../slices/dataSlice";

const appReducer = combineReducers({
  auth: authReducer,
  appState: appStateReducer,
  workouts: workoutsReducer,
  goals: goalsReducer,
  programs: programsReducer,
  meals: mealsReducer,
  trackings: trackingsReducer,
});

export type RootState = ReturnType<typeof appReducer>;

// Ending the session clears every slice, so the next account starts clean.
const rootReducer = (state: RootState | undefined, action: AnyAction) =>
  appReducer(action.type === resetState.type ? undefined : state, action);

export const store = configureStore({ reducer: rootReducer });

export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
