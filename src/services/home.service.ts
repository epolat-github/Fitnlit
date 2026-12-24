import { request } from "../utils/fetch";

export const getHomeData = (userId: string, token: string) =>
  request<any>(`/Home?UserId=${encodeURIComponent(userId)}`, { token });
