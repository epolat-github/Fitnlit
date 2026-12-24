import { jwtDecode } from "jwt-decode";

import { DecodedAccessToken } from "../types/auth.type";

export const decodeAccessToken = (token: string) => {
  const decoded = jwtDecode(token) as DecodedAccessToken;

  return {
    id: decoded[
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
    ],
    firstName:
      decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"],
    lastName:
      decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname"],
    email:
      decoded[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
      ],
    role: decoded[
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
    ],
    expiry: decoded.exp,
  };
};

/**
 * The API expects passwords as Base64 of their UTF-8 bytes. This is a wire
 * format, not encryption.
 */
export const encodePassword = (password: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(password)));

/**
 * Older API versions answer a wrong password and an unactivated account with
 * the same code, so the message is checked as well.
 */
export const isNotActivatedError = (error?: {
  code?: string;
  message?: string;
}) =>
  error?.code === "Login-NotActivated-403" ||
  error?.message === "Hesap onayı için mailinizi kontrol edin!";
