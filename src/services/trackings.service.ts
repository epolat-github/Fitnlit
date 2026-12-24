import { ApiError } from "../types/general.type";
import { EntryDetails, NewEntryBody, Trackings } from "../types/trackings.type";
import { decodeAccessToken } from "../utils/auth";
import { request } from "../utils/fetch";

export const getTrackings = (token: string) => {
  const { id } = decodeAccessToken(token);

  return request<Trackings>(`/TrackingMeta/GetTrackingMetaDatas?UserId=${id}`, {
    token,
  });
};

export const addNewTrackingEntry = (
  body: Omit<NewEntryBody, "userId">,
  token: string,
) =>
  request<ApiError>("/TrackingMeta/Upsert", {
    method: "POST",
    body: { ...body, userId: decodeAccessToken(token).id },
    token,
  });

export const getEntryDetailsByDate = (date: string, token: string) => {
  const { id } = decodeAccessToken(token);

  return request<EntryDetails>(
    `/TrackingMeta/FindTrackingMetaByUserIdAndDate?UserId=${id}&Date=${date}`,
    { token },
  );
};
