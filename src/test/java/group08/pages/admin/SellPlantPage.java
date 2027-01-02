package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/sales/new (SRS 6.5.2) */
public class SellPlantPage extends BasePage {
    private static final By PLANT = testId("sell-plant-select");
    private static final By QUANTITY = testId("sell-quantity");
    private static final By QUANTITY_ERROR = testId("sell-quantity-error");
    private static final By SUMMARY = testId("sale-summary");
    private static final By SELL = testId("sell-submit");

    public SellPlantPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/sales/new");
    }

    public void fill(String plant, String quantity) {
        select(PLANT, plant);
        type(QUANTITY, quantity);
    }

    public void clickSell() {
        click(SELL);
    }

    public List<String> plantOptions() {
        return options(PLANT);
    }

    public String quantityError() {
        return text(QUANTITY_ERROR);
    }

    /** For example: "Unit price 25.00 × 4 = Total 100.00" */
    public String summary() {
        return text(SUMMARY);
    }
}
