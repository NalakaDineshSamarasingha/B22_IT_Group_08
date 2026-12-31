package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** /admin/login (SRS 6.1) */
public class AdminLoginPage extends BasePage {
    private static final By LOGIN_BUTTON = testId("login-submit");

    public AdminLoginPage(Browser browser) {
        super(browser);
    }

    public boolean isShown() {
        return isShown(LOGIN_BUTTON);
    }
}
