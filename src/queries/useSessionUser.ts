import { useMemo } from "react";

import useToken from "../hooks/useToken";
import { decodeAccessToken } from "../utils/auth";

/** The token for requests and the user id that keeps cached data per account. */
const useSessionUser = () => {
  const token = useToken();

  const userId = useMemo(
    () => (token ? decodeAccessToken(token).id : undefined),
    [token],
  );

  return { token, userId };
};

export default useSessionUser;
