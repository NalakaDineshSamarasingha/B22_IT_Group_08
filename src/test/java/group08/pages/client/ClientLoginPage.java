package group08.pages.client;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** /client/login */
public class ClientLoginPage extends BasePage {
    private static final By USERNAME = testId("login-username");
    private static final By PASSWORD = testId("login-password");
    private static final By LOGIN_BUTTON = testId("login-submit");
    private static final By ALERT = By.cssSelector("[data-testid='login-alert'] .alert-text");

    public ClientLoginPage(Browser browser) {
        super(browser);
    }

    public void logIn(String username, String password) {
        type(USERNAME, username);
        type(PASSWORD, password);
        click(LOGIN_BUTTON);
    }

    public String alert() {
        return text(ALERT);
    }
}
