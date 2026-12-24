import { useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { useEffect } from "react";
import { AppState } from "react-native";

/** Slightly late, in case the clock of the phone is ahead of the server. */
const getDay = () => moment().subtract(10, "seconds").startOf("day");

const getTimeUntilNextDay = () =>
  getDay().add(1, "day").add(10, "seconds").diff(moment());

/** Renews the data on the screen when a new day begins while the app is open. */
const useNewDayRefresh = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    let day = getDay();
    let timeout: ReturnType<typeof setTimeout>;

    const checkDay = () => {
      const currentDay = getDay();

      if (!currentDay.isSame(day)) {
        day = currentDay;
        // returning to the app may have started the same requests already
        queryClient.invalidateQueries({}, { cancelRefetch: false });
      }

      clearTimeout(timeout);
      timeout = setTimeout(checkDay, Math.max(getTimeUntilNextDay(), 1000));
    };

    checkDay();

    // the timer can stop while the app is in the background
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") checkDay();
    });

    return () => {
      clearTimeout(timeout);
      subscription.remove();
    };
  }, [queryClient]);
};

export default useNewDayRefresh;
