import { test as base } from '@playwright/test';
import { ApiClient } from '../api/ApiClient';
import { AuthApi, LoginData } from '../api/AuthApi';
import { env } from '../config/env';
import { TestData } from '../data/TestData';

type WorkerFixtures = { adminSession: LoginData };
type TestFixtures = { guestApi: ApiClient; adminApi: ApiClient; data: TestData };

/** Base test: the browser is NOT logged in (Guest). API clients and test data are ready to use. */
export const test = base.extend<TestFixtures, WorkerFixtures>({
  adminSession: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: env.baseUrl });
      const { body } = await new AuthApi(new ApiClient(request)).adminLogin(env.admin.username, env.admin.password);
      await request.dispose();
      if (!body.data) throw new Error(`Admin login failed: ${body.message}`);
      await use(body.data);
    },
    { scope: 'worker' },
  ],
  guestApi: async ({ request }, use) => use(new ApiClient(request)),
  adminApi: async ({ request, adminSession }, use) => use(new ApiClient(request, adminSession.token)),
  data: async ({ adminApi }, use) => use(new TestData(adminApi)),
});

/** Same as `test`, but the browser is already logged in to the Admin App. */
export const adminTest = test.extend({
  storageState: async ({ adminSession }, use) => {
    const { token, expiresAt, user } = adminSession;
    const value = JSON.stringify({ token, expiresAt, username: user.username, fullName: user.fullName });
    await use({
      cookies: [],
      origins: [{ origin: new URL(env.baseUrl).origin, localStorage: [{ name: 'qa.admin.session', value }] }],
    });
  },
});

export { expect } from '@playwright/test';
