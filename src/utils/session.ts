import {
  deleteStoredSession,
  readStoredSession,
  Session,
  writeStoredSession,
} from "./sessionStorage";

/**
 * The signed-in user's tokens. Requests read them from here, so a renewed token
 * is used at once, before Redux has passed it on to the screens.
 */
let session: Session | null = null;

interface SessionListener {
  onRefreshed: (accessToken: string) => void;
  onExpired: () => void;
}

const listeners = new Set<SessionListener>();

export const subscribeToSession = (listener: SessionListener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getSession = () => session;

export const restoreSession = async () => {
  session = await readStoredSession();

  return session;
};

export const startSession = async (newSession: Session) => {
  session = newSession;
  await writeStoredSession(newSession);
};

export const endSession = async () => {
  session = null;
  await deleteStoredSession();
};

export const replaceTokens = async (newSession: Session) => {
  await startSession(newSession);

  // the user has signed out while the tokens were being saved
  if (session !== newSession) return;

  listeners.forEach(({ onRefreshed }) => onRefreshed(newSession.accessToken));
};

/** Ends the session because the server no longer accepts it. */
export const expireSession = async (expired: Session) => {
  // another request has already ended it, or someone else has signed in
  if (session !== expired) return;

  await endSession();
  listeners.forEach(({ onExpired }) => onExpired());
};
