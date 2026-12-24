export const toFirstLetterCapital = (value: string) => {
  if (value === "") return value;

  return `${value.toLowerCase().charAt(0).toUpperCase()}${value
    .toLowerCase()
    .substring(1)}`;
};

/** The API stores the names separately; the last word is the last name. */
export const splitFullName = (fullName: string) => {
  const words = fullName.trim().split(/\s+/);

  return {
    firstName: words.slice(0, -1).join(" "),
    lastName: words[words.length - 1],
  };
};
