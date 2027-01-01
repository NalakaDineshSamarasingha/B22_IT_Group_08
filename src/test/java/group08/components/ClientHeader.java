package group08.components;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** The header links and page title of the Client App (SRS 7.1). */
public class ClientHeader extends BasePage {
    private static final By USERNAME = testId("header-username");
    private static final By TITLE = testId("page-title");

    public ClientHeader(Browser browser) {
        super(browser);
    }

    /** @param name Login, Register, My Purchases or Logout */
    public boolean shows(String name) {
        return isShown(testId("header-" + name.toLowerCase().replace(' ', '-')));
    }

    public String username() {
        return text(USERNAME);
    }

    public String title() {
        return text(TITLE);
    }
}
