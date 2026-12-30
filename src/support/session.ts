import { LoginData } from '../api/AuthApi';
import { env } from '../config/env';

/** Browser storage of a user who is already logged in to the Admin App or the Client App. */
export function loggedIn(app: 'admin' | 'client', { token, expiresAt, user }: LoginData) {
  const value = JSON.stringify({ token, expiresAt, username: user.username, fullName: user.fullName });
  return {
    cookies: [],
    origins: [{ origin: new URL(env.baseUrl).origin, localStorage: [{ name: `qa.${app}.session`, value }] }],
  };
}
