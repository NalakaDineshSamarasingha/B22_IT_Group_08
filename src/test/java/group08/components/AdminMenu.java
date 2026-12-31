package group08.components;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** The top bar, menu and page title of the Admin App (SRS 2.3). */
public class AdminMenu extends BasePage {
    private static final By MENU = By.id("admin-menu");
    private static final By ACTIVE_ITEM = By.cssSelector("#admin-menu a.active");
    private static final By APP_NAME = By.cssSelector(".navbar-brand");
    private static final By TITLE = testId("page-title");

    public AdminMenu(Browser browser) {
        super(browser);
    }

    public void open(String name) {
        click(By.xpath("//*[@id='admin-menu']//a[contains(normalize-space(.), '" + name + "')]"));
    }

    public boolean isShown() {
        return isShown(MENU);
    }

    public String activeItem() {
        return text(ACTIVE_ITEM);
    }

    public String appName() {
        return text(APP_NAME);
    }

    public String title() {
        return text(TITLE);
    }
}
