# QA Training App - Test Automation (IS4600, Group 08)

UI and API tests written with [Playwright](https://playwright.dev) and TypeScript, using the Page Object Model.

## Before you start

- Node.js 20 or later, and Google Chrome
- The QA Training App running at http://localhost:8080 (see the Deployment Guide)

> **Warning:** every test deletes ALL sales, plants and categories in the app before it starts.
> The tests refuse to do this on anything other than a local server.

## Run

```bash
npm install
npm test              # everything
npm run test:m3       # one module (m1 ... m6)
npm run test:headed   # UI tests in a visible browser
npm run report        # open the HTML report
```

If your app uses another port or passwords, set `BASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`,
`CLIENT_USERNAME` or `CLIENT_PASSWORD`.

`TC_ACC_API_005` (expired token) is skipped unless you set `JWT_SECRET` to the `app.jwt.secret` value from your
`application.yml`: `JWT_SECRET="..." npm run test:m1`. Never commit the secret.

## Test accounts

Users cannot be deleted in the app, so:

- `jane_doe` and `newbie_01` are registered the first time they are needed and then reused.
- Registration tests use a new username each time, such as `john_mfx2k1a9`.
- Accounts are registered through the Register page, because accounts created with the API cannot log in (BUG_M6_001).

## Structure

| Folder | Contents |
|---|---|
| `src/pages` | Page objects: locators and actions of each page. No checks. |
| `src/components` | Parts used on several pages, such as the confirm dialog |
| `src/api` | One class per API group |
| `src/data` | Creates and deletes test data through the API |
| `src/fixtures` | Login, API clients and test data, ready for each test |
| `tests` | One folder per module. Steps and checks only. |

## Known bugs

Tests tagged `@known-bug` fail on purpose: they check what the SRS requires, and the app does not do it yet.
To leave them out: `npx playwright test --grep-invert @known-bug`

## Work on your module

| Module | Branch | Owner |
|---|---|---|
| M1 Access Control | `m1-access-control` | 225058U |
| M2 Dashboard & Users | `m2-dashboard-users` | 225017U |
| M3 Categories | `m3-categories` | 224022X |
| M4 Plants | `m4-plants` | 225079J |
| M5 Sales & Purchases | `m5-sales-purchases` | 225084U |
| M6 Registration & Catalog | `m6-registration-catalog` | 225097L |

1. Switch to your branch: `git switch <your branch>`, then `npm install`.
2. Run your tests (for example `npm run test:m4`), read them, and improve them.
3. Start each test title with its test case ID, and tag it with your module and `@API` or `@UI`.
4. Run `npm run typecheck` and your tests, commit, push your branch, and open a pull request to `main`.
