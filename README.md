# QA Training App - Test Automation (IS4600, Group 08)

Automated tests for the QA Training App, written with:

- **Cucumber** - the test cases, as Given / When / Then scenarios
- **Selenium** - UI tests in Chrome, with the Page Object Model (POM)
- **Rest Assured** - API tests

## Before you start

- **Java 21 or later** (JDK) and **Google Chrome**. Maven is not needed: the project contains the Maven Wrapper (`mvnw`).
- The **QA Training App running** at http://localhost:8080 (see the Deployment Guide). Check: http://localhost:8080/api/health

> **Warning:** every scenario first deletes ALL sales, plants and categories in the app.
> The tests refuse to do this on anything other than a local server.

## Run

| To run | Windows (PowerShell) | Mac |
|---|---|---|
| Everything | `.\mvnw.cmd test` | `./mvnw test` |
| One module | `.\mvnw.cmd test "-Dtags=@M3"` | `./mvnw test "-Dtags=@M3"` |
| Only the UI tests | `.\mvnw.cmd test "-Dtags=@M3 and @UI"` | `./mvnw test "-Dtags=@M3 and @UI"` |
| Only the API tests | `.\mvnw.cmd test "-Dtags=@M3 and @API"` | `./mvnw test "-Dtags=@M3 and @API"` |
| One test case | `.\mvnw.cmd test "-Dtc=TC_CAT_UI_016"` | `./mvnw test "-Dtc=TC_CAT_UI_016"` |
| Without a visible browser | add `"-Dheadless=true"` | add `"-Dheadless=true"` |

Keep the quotes. The first run downloads the libraries, so it needs internet and takes longer.

**Report:** open `target/cucumber-report.html` in a browser. Failed UI scenarios have a screenshot.

**`BUILD FAILURE` is expected** when a scenario tagged `@known-bug` ran: it found a real bug.
To leave these out: `"-Dtags=not @known-bug"`.

If your app uses another address or other passwords, set the environment variables `BASE_URL`, `ADMIN_USERNAME`,
`ADMIN_PASSWORD`, `CLIENT_USERNAME` or `CLIENT_PASSWORD`.

`TC_ACC_API_005` (expired token) is skipped unless the environment variable `JWT_SECRET` has the `app.jwt.secret` value
from your `application.yml`. Never commit the secret.

## Structure

| Folder | Contents |
|---|---|
| `src/test/resources/features` | The test cases (Cucumber feature files), one folder per module |
| `src/test/java/group08/steps` | Step definitions: the Java code behind each Given / When / Then. All checks are here |
| `src/test/java/group08/pages` | Page objects: locators and actions of one page. No checks |
| `src/test/java/group08/components` | Parts used on several pages: menu, header, message and dialog |
| `src/test/java/group08/api` | Sends the API requests with Rest Assured |
| `src/test/java/group08/data` | Creates and deletes test data through the API |
| `src/test/java/group08/support` | Browser, waiting, hooks, and `World`: what the steps of one scenario share |
| `src/test/java/group08/RunCucumberTest.java` | Starts Cucumber |

A UI step goes: feature file -> step definition (`CategorySteps`) -> page object (`CategoryListPage`) -> Selenium.
An API step goes: feature file -> step definition (`ApiSteps`) -> `ApiClient` -> Rest Assured.

In the feature files, `{Indoor}` is replaced by the ID of the category with that name, because IDs are different in every run.

## Test accounts

Users cannot be deleted in the app, so:

- `jane_doe` ("Jane") and `newbie_01` ("Newbie") are registered the first time they are needed, and then reused.
- Registration tests use a new username each time, such as `john_mfx2k1a9`.
- Jane and Newbie are registered through the Register page, because accounts created with the API cannot log in (BUG_M6_001).

## Work on your module

| Module | Branch | Owner |
|---|---|---|
| M1 Access Control | `m1-access-control` | 225058U |
| M2 Dashboard & Users | `m2-dashboard-users` | 225017U |
| M3 Categories | `m3-categories` | 224022X |
| M4 Plants | `m4-plants` | 225079J |
| M5 Sales & Purchases | `m5-sales-purchases` | 225084U |
| M6 Registration & Catalog | `m6-registration-catalog` | 225097L |

1. Switch to your branch: `git switch <your branch>`.
2. Run your tests, read them, and improve them.
3. Start each scenario name with its test case ID. The feature file is tagged with your module and `@API` or `@UI`.
4. A step sentence must be unique in the whole project, so name your page or module in it.
5. Commit, push your branch, and open a pull request to `main`.
