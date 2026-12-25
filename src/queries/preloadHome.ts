import { goalsQuery } from "./goals";
import { homeQuery } from "./home";
import { decodeAccessToken } from "../utils/auth";
import { queryClient } from "../utils/queryClient";

/** On a slow connection the app opens anyway and Home shows its own loading. */
const MAX_WAIT_MS = 3000;

/** Loads what the Home screen needs, so that it opens without a loading state. */
export const preloadHome = async (token: string) => {
  const { id: userId } = decodeAccessToken(token);
  let timer: ReturnType<typeof setTimeout> | undefined;

  // prefetchQuery never throws: Home shows the error and offers to retry
  await Promise.race([
    Promise.all([
      queryClient.prefetchQuery(homeQuery(token, userId)),
      queryClient.prefetchQuery(goalsQuery(token, userId)),
    ]),
    new Promise((resolve) => {
      timer = setTimeout(resolve, MAX_WAIT_MS);
    }),
  ]);

  clearTimeout(timer);
};
