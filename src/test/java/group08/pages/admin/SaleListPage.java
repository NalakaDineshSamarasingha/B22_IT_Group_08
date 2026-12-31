package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/sales (SRS 6.5.1) */
public class SaleListPage extends BasePage {
    private static final By SELL = testId("sell-plant");
    private static final By SEARCH_BUTTON = testId("sale-search-button");
    private static final By CUSTOMER_TYPE = testId("sale-customer-type");
    private static final By SOLD_FROM = testId("sale-sold-from");
    private static final By SOLD_TO = testId("sale-sold-to");
    private static final By SOLD_TO_ERROR = testId("sale-sold-to-error");
    private static final By HEADERS = By.cssSelector("[data-testid='sales-table'] thead th");
    private static final By CUSTOMERS = By.cssSelector("#sales-body .sale-customer");
    private static final By GREY_BADGES = By.cssSelector("#sales-body .sale-customer .badge.text-bg-secondary");
    private static final By QUANTITIES = By.cssSelector("#sales-body .sale-quantity");
    private static final By TOTALS = By.cssSelector("#sales-body .sale-total");
    private static final By DATES = By.cssSelector("#sales-body .sale-date");
    private static final By EMPTY = testId("sales-empty");

    public SaleListPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/sales");
    }

    public void clickSellPlant() {
        click(SELL);
    }

    public void filterByCustomerType(String option) {
        select(CUSTOMER_TYPE, option);
    }

    /** Dates as 2026-11-30. Set by script, because typing in a date field depends on the computer's language. */
    public void searchSold(String from, String to) {
        browser.script("arguments[0].value = arguments[1]", waitFor(SOLD_FROM), from);
        browser.script("arguments[0].value = arguments[1]", waitFor(SOLD_TO), to);
        click(SEARCH_BUTTON);
    }

    public void clickDelete(String plant, String customer) {
        click(By.cssSelector("[aria-label='Delete sale of %s to %s']".formatted(plant, customer)));
    }

    public List<String> headers() {
        return texts(HEADERS);
    }

    public List<String> customers() {
        return texts(CUSTOMERS);
    }

    public List<String> greyBadges() {
        return texts(GREY_BADGES);
    }

    public List<String> quantities() {
        return texts(QUANTITIES);
    }

    public List<String> totals() {
        return texts(TOTALS);
    }

    public List<String> dates() {
        return texts(DATES);
    }

    public String soldToError() {
        return text(SOLD_TO_ERROR);
    }

    public String emptyMessage() {
        return text(EMPTY);
    }
}
