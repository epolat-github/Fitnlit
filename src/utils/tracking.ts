import moment from "moment";

export const formatStatValue = (type: "cm" | "kg", value: number) => {
  if (value === 0) return "-";

  return `${value} ${type}`;
};

export const formatEntryDate = (date: string) => {
  return moment(date, "YYYY-MM-DD").format("DD MMMM YYYY");
};
