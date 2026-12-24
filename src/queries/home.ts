import { skipToken, useQuery } from "@tanstack/react-query";

import useSessionUser from "./useSessionUser";
import { getHome } from "../services/home.service";

export const HOME_KEY = "home";

export const useHome = () => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [HOME_KEY, userId],
    queryFn: token ? () => getHome(token) : skipToken,
  });
};
