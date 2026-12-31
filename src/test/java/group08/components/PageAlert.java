package group08.components;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** The success or error message at the top of a page. */
public class PageAlert extends BasePage {
    private static final By TEXT = By.cssSelector("[data-testid='page-alert'] .alert-text");

    public PageAlert(Browser browser) {
        super(browser);
    }

    public boolean isShown() {
        return isShown(TEXT);
    }

    public String message() {
        return text(TEXT);
    }
}
