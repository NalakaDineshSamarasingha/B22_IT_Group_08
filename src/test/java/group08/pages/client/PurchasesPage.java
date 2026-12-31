package group08.pages.client;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /client/purchases (SRS 7.6) */
public class PurchasesPage extends BasePage {
    private static final By HEADERS = By.cssSelector("[data-testid='purchases-table'] thead th");
    private static final By SORTABLE_HEADERS = By.cssSelector("[data-testid='purchases-table'] thead th button");
    private static final By ROWS = By.cssSelector("#purchases-body tr[data-id]");
    private static final By ROW_BUTTONS = By.cssSelector("#purchases-body tr[data-id] button");
    private static final By PLANTS = By.cssSelector("#purchases-body .purchase-plant");
    private static final By EMPTY = testId("purchases-empty");
    private static final By BROWSE_PLANTS = testId("browse-plants");

    public PurchasesPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/client/purchases");
    }

    public void clickBrowsePlants() {
        click(BROWSE_PLANTS);
    }

    public List<String> headers() {
        return texts(HEADERS);
    }

    public List<String> sortableHeaders() {
        return texts(SORTABLE_HEADERS);
    }

    public int rowCount() {
        return findAll(ROWS).size();
    }

    public int rowButtonCount() {
        return findAll(ROW_BUTTONS).size();
    }

    public List<String> plants() {
        return texts(PLANTS);
    }

    /** @param cell quantity, unit-price, total or date */
    public String cell(int purchaseId, String cell) {
        return text(By.cssSelector("#purchases-body tr[data-id='%d'] .purchase-%s".formatted(purchaseId, cell)));
    }

    /** @param cell quantity, unit-price, total or date */
    public List<String> cells(String cell) {
        return texts(By.cssSelector("#purchases-body .purchase-" + cell));
    }

    public String emptyMessage() {
        return text(EMPTY);
    }

    public String browsePlantsText() {
        return text(BROWSE_PLANTS);
    }
}
