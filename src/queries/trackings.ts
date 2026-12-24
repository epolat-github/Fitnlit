import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import useSessionUser from "./useSessionUser";
import {
  addNewTrackingEntry,
  getEntryDetailsByDate,
  getTrackings,
} from "../services/trackings.service";
import { NewEntryBody } from "../types/trackings.type";

const TRACKINGS_KEY = "trackings";

export const useTrackings = () => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [TRACKINGS_KEY, userId, "summary"],
    queryFn: token ? () => getTrackings(token) : skipToken,
  });
};

export const useEntryDetails = (date: string) => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [TRACKINGS_KEY, userId, "entry", date],
    queryFn: token ? () => getEntryDetailsByDate(date, token) : skipToken,
  });
};

export const useAddTrackingEntry = () => {
  const { token } = useSessionUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Omit<NewEntryBody, "userId">) =>
      addNewTrackingEntry(body, token as string),
    // renews the summary and the details of every day
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [TRACKINGS_KEY] });
    },
  });
};
