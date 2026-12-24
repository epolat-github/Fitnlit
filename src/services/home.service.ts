import { HomeResponse } from "../types/home.type";
import { decodeAccessToken } from "../utils/auth";
import { request } from "../utils/fetch";

export const getHome = (token: string) => {
  const { id } = decodeAccessToken(token);

  return request<HomeResponse>(`/Home?UserId=${id}`, { token });
};
