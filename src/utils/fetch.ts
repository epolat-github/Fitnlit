import { API_URL } from "./config";
import { expireSession, getSession, replaceTokens } from "./session";
import { Session } from "./sessionStorage";
import { Tokens } from "../types/auth.type";

const REQUEST_TIMEOUT_MS = 20000;

const DEFAULT_ERROR_MESSAGE = "Bir şeyler ters gitti. Lütfen tekrar deneyin.";
const CONNECTION_ERROR_MESSAGE =
  "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.";
const RATE_LIMIT_ERROR_MESSAGE =
  "Çok fazla deneme yaptınız. Lütfen bir dakika sonra tekrar deneyin.";

export const parseSafeJSON = async <T = any>(
  response: Response,
): Promise<T | null> => {
  const contentType = response.headers.get("Content-Type");

  if (contentType?.includes("application/json")) {
    try {
      return await response.json();
    } catch (error) {
      console.warn("JSON parse error:", error);
      return null;
    }
  }

  return null;
};

/**
 * `code` is the business code from the API ("Login-403"), or "HTTP-<status>"
 * when there is none. It survives Redux Toolkit's error serialization.
 */
export class RequestError extends Error {
  code: string;
  /** 0 when the server could not be reached. */
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "RequestError";
    this.code = code;
    this.status = status;
  }
}

export const SESSION_EXPIRED_MESSAGE =
  "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.";

interface RequestOptions {
  method?: "GET" | "POST";
  body?: object;
  /** Pass the access token for endpoints that need a signed-in user. */
  token?: string;
  /** For answers that take long to load, e.g. a video. */
  timeoutMs?: number;
}

/**
 * Sends one request. Older API versions report some failures with HTTP 200 and
 * `isSuccess: false`, so those are turned into a RequestError too.
 */
const send = async <T>(
  path: string,
  {
    method = "GET",
    body,
    token,
    timeoutMs = REQUEST_TIMEOUT_MS,
  }: RequestOptions,
): Promise<T> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  let data: any;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: controller.signal,
    });

    data = await parseSafeJSON(response);
  } catch {
    throw new RequestError(CONNECTION_ERROR_MESSAGE, "CONNECTION", 0);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok || data?.isSuccess === false) {
    const fallbackMessage =
      response.status === 429
        ? RATE_LIMIT_ERROR_MESSAGE
        : DEFAULT_ERROR_MESSAGE;

    throw new RequestError(
      data?.message || fallbackMessage,
      data?.kod || `HTTP-${response.status}`,
      response.status,
    );
  }

  return data as T;
};

const sessionExpiredError = () =>
  new RequestError(SESSION_EXPIRED_MESSAGE, "SESSION-EXPIRED", 401);

const requestNewTokens = async (session: Session) => {
  let tokens: Tokens;

  try {
    const response = await send<{ token: Tokens }>("/Auth/refreshToken", {
      method: "POST",
      body: {
        refreshToken: session.refreshToken,
        application: "FITNLIT_MOBILE",
      },
    });

    tokens = response.token;
  } catch (err: any) {
    // Without a clear "no" from the server (offline, server error, too many
    // requests) the session may still be valid, so the user stays signed in.
    const isRejected = [400, 401, 403, 404].includes(err?.status);

    if (!isRejected) throw err;

    await expireSession(session);
    throw sessionExpiredError();
  }

  // the user has signed out in the meantime
  if (getSession() !== session) throw sessionExpiredError();

  await replaceTokens({
    accessToken: tokens.acessToken,
    refreshToken: tokens.refreshToken,
  });

  return tokens.acessToken;
};

let pendingRenewal: Promise<string> | null = null;

/**
 * A refresh token works once, so requests that fail together must share one
 * renewal; a second one would be rejected and sign the user out.
 */
const renewAccessToken = (rejectedToken: string) => {
  const session = getSession();

  if (!session) return Promise.reject(sessionExpiredError());

  // renewed while this request was on its way
  if (session.accessToken !== rejectedToken) {
    return Promise.resolve(session.accessToken);
  }

  pendingRenewal ??= requestNewTokens(session).finally(() => {
    pendingRenewal = null;
  });

  return pendingRenewal;
};

/**
 * Sends a request and, when the access token has expired, renews it and tries
 * once more. If that fails too, the session ends (see subscribeToSession).
 */
export const request = async <T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> => {
  // screens can hold a token that has just been replaced
  const token = options.token && (getSession()?.accessToken ?? options.token);

  try {
    return await send<T>(path, { ...options, token });
  } catch (err: any) {
    // without a session this is a failed login, not an expired token
    if (err?.status !== 401 || !token || !getSession()) {
      throw err;
    }
  }

  const newToken = await renewAccessToken(token);

  try {
    return await send<T>(path, { ...options, token: newToken });
  } catch (err: any) {
    if (err?.status !== 401) throw err;

    // even a brand new token is rejected, e.g. the account was blocked
    const session = getSession();
    if (session?.accessToken === newToken) await expireSession(session);

    throw sessionExpiredError();
  }
};
