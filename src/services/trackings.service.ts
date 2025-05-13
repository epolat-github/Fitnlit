import { ApiError } from "../types/general.type";
import { EntryDetails, NewEntryBody, Trackings } from "../types/trackings.type";
import { decodeAccessToken } from "../utils/auth";
import { API_URL } from "../utils/config";

export const getTrackings = async (token: string) => {
  const { id } = decodeAccessToken(token);

  const url = `${API_URL}/TrackingMeta/GetTrackingMetaDatas?UserId=${id}`;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      (data as ApiError).message || "Unknown error when fetching trackings.",
    );
  }

  return data as Trackings;
};

export const addNewTrackingEntry = async (
  body: Omit<NewEntryBody, "userId">,
  token: string,
) => {
  const { id } = decodeAccessToken(token);

  const url = `${API_URL}/TrackingMeta/Upsert`;

  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify({
      ...body,
      userId: id,
    }),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      (data as ApiError).message || "Unknown error when adding a new entry.",
    );
  }

  return data;
};

export const getEntryDetailsByDate = async (date: string, token: string) => {
  const { id } = decodeAccessToken(token);

  const url = `${API_URL}/TrackingMeta/FindTrackingMetaByUserIdAndDate?UserId=${id}&Date=${date}`;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      (data as ApiError).message ||
        "Unknown error when fetching entry details.",
    );
  }

  return data as EntryDetails;
};
