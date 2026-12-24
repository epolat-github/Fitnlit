import { focusManager, QueryClient } from "@tanstack/react-query";
import { AppState } from "react-native";

const MINUTE = 60 * 1000;

/** Programs and recipes only change when an admin edits them in the panel. */
export const CATALOG_CACHE = {
  staleTime: 30 * MINUTE,
  gcTime: 30 * MINUTE,
};

// Browsers report focus by themselves, React Native has to be told. Old data
// is then renewed when the user returns to the app, e.g. on the next day.
focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener("change", (state) =>
    handleFocus(state === "active"),
  );

  return () => subscription.remove();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: MINUTE,
      gcTime: 5 * MINUTE,
      // Asking again only helps when the server was unreachable or failed.
      retry: (failureCount, error) => {
        const { status } = error as { status?: number };
        const isTemporary = status === 0 || (!!status && status >= 500);

        return isTemporary && failureCount < 2;
      },
    },
    mutations: {
      // The API adds the sent amount to the total. If only the answer was lost,
      // sending it again would count it twice.
      retry: false,
    },
  },
});
