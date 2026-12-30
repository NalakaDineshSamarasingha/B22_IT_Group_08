import { Browser, BrowserContextOptions, Page, test as base } from '@playwright/test';
import { ApiClient } from '../api/ApiClient';
import { AuthApi, LoginData } from '../api/AuthApi';
import { UserApi } from '../api/UserApi';
import { env } from '../config/env';
import { Account, JANE } from '../data/accounts';
import { TestData } from '../data/TestData';
import { RegisterPage } from '../pages/client/RegisterPage';
import { loggedIn } from '../support/session';

type WorkerFixtures = { adminSession: LoginData; clientSession: LoginData };
type TestFixtures = {
  guestApi: ApiClient;
  adminApi: ApiClient;
  /** API client of the default Client, "user". */
  clientApi: ApiClient;
  data: TestData;
  /** Makes sure a Client is registered and active, and logs in. */
  clientAccount: (account: Account) => Promise<{ id: number; session: LoginData; api: ApiClient }>;
  /** Client "jane_doe", active and logged in. */
  jane: { id: number; session: LoginData; api: ApiClient };
  /** Opens a second, separate browser session. */
  openBrowser: (storageState?: BrowserContextOptions['storageState']) => Promise<Page>;
};

/**
 * Registers through the Register page: accounts created with the registration API
 * cannot log in (BUG_M6_001).
 */
async function register(browser: Browser, account: Account): Promise<void> {
  const context = await browser.newContext({ baseURL: env.baseUrl, storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  await registerPage.register(account);
  await page.waitForURL('**/client/login');
  await context.close();
}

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
  clientSession: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: env.baseUrl });
      const { body } = await new AuthApi(new ApiClient(request)).clientLogin(env.client.username, env.client.password);
      await request.dispose();
      if (!body.data) throw new Error(`Client login failed: ${body.message}`);
      await use(body.data);
    },
    { scope: 'worker' },
  ],
  guestApi: async ({ request }, use) => use(new ApiClient(request)),
  adminApi: async ({ request, adminSession }, use) => use(new ApiClient(request, adminSession.token)),
  clientApi: async ({ request, clientSession }, use) => use(new ApiClient(request, clientSession.token)),
  data: async ({ adminApi }, use) => use(new TestData(adminApi)),
  clientAccount: async ({ browser, request, guestApi, adminApi }, use) => {
    await use(async (account) => {
      const users = new UserApi(adminApi);
      if (!(await users.find(account.username))) await register(browser, account);
      await users.setStatus(account.username, 'ACTIVE');
      const { body } = await new AuthApi(guestApi).clientLogin(account.username, account.password);
      if (!body.data) throw new Error(`"${account.username}" cannot log in: ${body.message}`);
      const user = await users.find(account.username);
      return { id: user!.id, session: body.data, api: new ApiClient(request, body.data.token) };
    });
  },
  jane: async ({ clientAccount }, use) => use(await clientAccount(JANE)),
  openBrowser: async ({ browser }, use) => {
    const opened: Page[] = [];
    await use(async (storageState = { cookies: [], origins: [] }) => {
      const context = await browser.newContext({ baseURL: env.baseUrl, storageState });
      opened.push(await context.newPage());
      return opened[opened.length - 1];
    });
    for (const page of opened) await page.context().close();
  },
});

/** Same as `test`, but the browser is already logged in to the Admin App. */
export const adminTest = test.extend({
  storageState: async ({ adminSession }, use) => use(loggedIn('admin', adminSession)),
});

/** Same as `test`, but the browser is already logged in to the Client App as "user". */
export const clientTest = test.extend({
  storageState: async ({ clientSession }, use) => use(loggedIn('client', clientSession)),
});

export { expect } from '@playwright/test';
