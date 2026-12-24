import { GENDER } from "./auth.type";

export interface Profile {
  birthDate: string | null;
  email: string;
  firstName: string;
  lastName: string;
  gender: GENDER | null;
  profilePicture: string | null;
  // isPremium: boolean;
}
