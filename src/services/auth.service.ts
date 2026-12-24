import {
  ActivateAccountBody,
  ChangePasswordBody,
  CheckForgotPasswordKeyBody,
  DeleteAccountRequest,
  EmailBody,
  LoginBody,
  LoginResponse,
  LogoutBody,
  RegisterBody,
  ResetPasswordByEmailBody,
  UpdateProfileRequest,
} from "../types/auth.type";
import { ApiError } from "../types/general.type";
import { Profile } from "../types/user.type";
import { decodeAccessToken, encodePassword } from "../utils/auth";
import { request } from "../utils/fetch";

export const login = (body: LoginBody) =>
  request<LoginResponse>("/AuthMobile/LoginMobile", {
    method: "POST",
    body: { ...body, password: encodePassword(body.password) },
  });

export const register = (body: RegisterBody) =>
  request<ApiError>("/AuthMobile/RegisterMobile", {
    method: "POST",
    body: {
      ...body,
      password: encodePassword(body.password),
      passwordConfirm: encodePassword(body.passwordConfirm),
    },
  });

export const activateAccount = (body: ActivateAccountBody) =>
  request<ApiError>("/UserAppRoleRel/ActivateUser", { method: "POST", body });

export const resendActivationCode = (body: EmailBody) =>
  request<ApiError>("/AuthMobile/ResendActivationCode", {
    method: "POST",
    body,
  });

export const logout = (token: string, pushNotificationToken?: string) => {
  const body: LogoutBody = {
    phoneNotifToken: pushNotificationToken,
    userId: decodeAccessToken(token).id,
  };

  return request<ApiError>("/AuthMobile/LogoutMobile", {
    method: "POST",
    body,
    token,
  });
};

export const generateForgotPasswordKey = (body: EmailBody) =>
  request<ApiError>("/AuthMobile/GenerateForgotPasswordKey", {
    method: "POST",
    body,
  });

export const checkForgotPasswordKey = (body: CheckForgotPasswordKeyBody) =>
  request<ApiError>("/AuthMobile/CheckForgotPasswordKey", {
    method: "POST",
    body,
  });

/**
 * This endpoint decodes the password before saving it. Older API versions only
 * accept the Base64 text at login, so encoding twice keeps the two matching.
 * Newer versions accept both; drop one encoding once the live API is updated.
 */
export const resetPasswordByEmail = (body: ResetPasswordByEmailBody) => {
  const password = encodePassword(encodePassword(body.password));

  return request<ApiError>("/AuthMobile/ResetPasswordByEmail", {
    method: "POST",
    body: { ...body, password, passwordConfirm: password },
  });
};

export const changePassword = (body: ChangePasswordBody, token: string) => {
  const newPassword = encodePassword(body.newPassword);

  return request<ApiError>("/Auth/ChangePassword", {
    method: "POST",
    body: {
      userId: decodeAccessToken(token).id,
      oldPassword: encodePassword(body.oldPassword),
      newPassword,
      newPasswordAgain: newPassword,
    },
    token,
  });
};

export const getProfile = (token: string) => {
  const { id } = decodeAccessToken(token);

  return request<Profile>(`/AuthMobile/GetProfileDetails?UserId=${id}`, {
    token,
  });
};

export const updateProfile = (body: UpdateProfileRequest, token: string) =>
  request<Profile>("/AuthMobile/UpdateProfileDetails", {
    method: "POST",
    // Only the day: the API moves a date with a time 3 hours on at every save.
    body: { ...body, birthDate: body.birthDate?.slice(0, 10) ?? null },
    token,
  });

export const deleteAccount = (notificationToken: string, token: string) => {
  const body: DeleteAccountRequest = {
    phoneNotifToken: notificationToken,
    userId: decodeAccessToken(token).id,
  };

  return request<ApiError>("/AuthMobile/DeleteUserMobile", {
    method: "POST",
    body,
    token,
  });
};
