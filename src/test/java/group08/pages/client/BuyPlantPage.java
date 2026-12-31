package group08.pages.client;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** /client/plants/{id}/buy (SRS 7.5) */
public class BuyPlantPage extends BasePage {
    private static final By CARD = testId("buy-card");
    private static final By PLANT_NAME = testId("buy-plant-name");
    private static final By UNIT_PRICE = testId("buy-unit-price");
    private static final By AVAILABLE_STOCK = testId("buy-available-stock");
    private static final By QUANTITY = testId("buy-quantity");
    private static final By QUANTITY_ERROR = testId("buy-quantity-error");
    private static final By TOTAL_PRICE = testId("buy-total-price");
    private static final By OUT_OF_STOCK = testId("out-of-stock-message");
    private static final By CONFIRM = testId("confirm-purchase");

    public BuyPlantPage(Browser browser) {
        super(browser);
    }

    public void open(int plantId) {
        browser.open("/client/plants/" + plantId + "/buy");
    }

    public void typeQuantity(String quantity) {
        type(QUANTITY, quantity);
    }

    public void clickConfirm() {
        click(CONFIRM);
    }

    public boolean isShown() {
        return isShown(CARD);
    }

    public String plantName() {
        return text(PLANT_NAME);
    }

    public String unitPrice() {
        return text(UNIT_PRICE);
    }

    public String availableStock() {
        return text(AVAILABLE_STOCK);
    }

    public String quantity() {
        return value(QUANTITY);
    }

    public String quantityError() {
        return text(QUANTITY_ERROR);
    }

    public String totalPrice() {
        return text(TOTAL_PRICE);
    }

    public String outOfStockMessage() {
        return text(OUT_OF_STOCK);
    }

    public String outOfStockClass() {
        return classOf(find(OUT_OF_STOCK));
    }

    public boolean canConfirm() {
        return find(CONFIRM).isEnabled();
    }
}
