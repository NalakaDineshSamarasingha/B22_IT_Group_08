package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/dashboard (SRS 6.2) */
public class DashboardPage extends BasePage {
    private static final By CARDS = By.cssSelector("#dashboard-cards section");

    public DashboardPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/dashboard");
    }

    /** @param name View categories, View plants, View sales or View users */
    public void clickLink(String name) {
        click(By.xpath("//*[@id='dashboard-cards']//a[contains(normalize-space(.), '" + name + "')]"));
    }

    /** The full text of each card. */
    public List<String> cards() {
        return texts(CARDS);
    }

    /** @param name main categories, sub categories, total plants, low stock, total sales, total revenue, total users, ... */
    public String number(String name) {
        return text(testId("dashboard-" + name.replace(' ', '-')));
    }
}
