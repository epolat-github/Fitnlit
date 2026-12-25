import { queryOptions, skipToken, useQuery } from "@tanstack/react-query";

import useSessionUser from "./useSessionUser";
import { getHome } from "../services/home.service";

export const HOME_KEY = "home";

type SessionUser = ReturnType<typeof useSessionUser>;

export const homeQuery = (
  token: SessionUser["token"],
  userId: SessionUser["userId"],
) =>
  queryOptions({
    queryKey: [HOME_KEY, userId],
    queryFn: token ? () => getHome(token) : skipToken,
  });

export const useHome = () => {
  const { token, userId } = useSessionUser();

  return useQuery(homeQuery(token, userId));
};
