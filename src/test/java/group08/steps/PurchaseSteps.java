package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.pages.client.BuyPlantPage;
import group08.pages.client.PurchasesPage;
import group08.support.Actor;
import group08.support.Dates;
import group08.support.World;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;
import org.assertj.core.api.SoftAssertions;

/** Module M5 - Buy Plant and My Purchases (225084U): UI steps. */
public class PurchaseSteps {
    private final World world;
    private final BuyPlantPage buyPage;
    private final PurchasesPage purchasesPage;

    public PurchaseSteps(World world) {
        this.world = world;
        this.buyPage = new BuyPlantPage(world.browser);
        this.purchasesPage = new PurchasesPage(world.browser);
    }

    // ---- Buy Plant ----

    @When("the Client opens Buy Plant for {string}")
    public void openBuy(String plant) {
        buyPage.open(world.id(plant));
        eventually(() -> assertThat(buyPage.plantName()).isEqualTo(plant)); // the page is loaded
    }

    @When("the Client types the buy quantity {string}")
    public void typeQuantity(String quantity) {
        buyPage.typeQuantity(quantity);
    }

    @When("the Client confirms the purchase")
    public void confirm() {
        buyPage.clickConfirm();
    }

    @Then("Buy Plant shows the unit price {string}")
    public void checkUnitPrice(String price) {
        eventually(() -> assertThat(buyPage.unitPrice()).isEqualTo(price));
    }

    @Then("Buy Plant shows the available stock {string}")
    public void checkStock(String stock) {
        eventually(() -> assertThat(buyPage.availableStock()).isEqualTo(stock));
    }

    @Then("Buy Plant shows the quantity {string}")
    public void checkQuantity(String quantity) {
        eventually(() -> assertThat(buyPage.quantity()).isEqualTo(quantity));
    }

    @Then("Buy Plant shows the total price {string}")
    public void checkTotal(String total) {
        eventually(() -> assertThat(buyPage.totalPrice()).isEqualTo(total));
    }

    @Then("the buy quantity error is {string}")
    public void checkQuantityError(String error) {
        eventually(() -> assertThat(buyPage.quantityError()).isEqualTo(error));
    }

    @Then("the yellow message {string} is shown and the purchase cannot be confirmed")
    public void checkOutOfStock(String message) {
        eventually(() -> {
            assertThat(buyPage.outOfStockMessage()).isEqualTo(message);
            assertThat(buyPage.outOfStockClass()).contains("alert-warning");
            assertThat(buyPage.canConfirm()).as("Confirm button is enabled").isFalse();
        });
    }

    // ---- My Purchases ----

    @When("the Client opens My Purchases")
    public void openPurchases() {
        purchasesPage.open();
    }

    @When("the Client clicks Browse plants")
    public void clickBrowsePlants() {
        assertThat(purchasesPage.browsePlantsText()).isEqualTo("Browse plants");
        purchasesPage.clickBrowsePlants();
    }

    @Then("My Purchases shows only {int} × {string} for {string}, total {string}")
    public void checkPurchase(int quantity, String plant, String unitPrice, String total) {
        eventually(() -> {
            assertThat(purchasesPage.plants()).containsExactly(plant);
            assertThat(purchasesPage.cells("quantity")).containsExactly(String.valueOf(quantity));
            assertThat(purchasesPage.cells("unit-price")).containsExactly(unitPrice);
            assertThat(purchasesPage.cells("total")).containsExactly(total);
        });
    }

    @Then("My Purchases is empty with the message {string}")
    public void checkEmpty(String message) {
        eventually(() -> assertThat(purchasesPage.emptyMessage()).isEqualTo(message));
    }

    @Then("My Purchases has the columns {list}")
    public void checkColumns(List<String> columns) {
        eventually(() -> assertThat(purchasesPage.headers()).isEqualTo(columns));
    }

    @Then("My Purchases can be sorted by {list} only")
    public void checkSortable(List<String> columns) {
        assertThat(purchasesPage.sortableHeaders()).isEqualTo(columns);
    }

    @Then("My Purchases still shows the old unit price {string}")
    public void checkOldPrice(String price) {
        int id = world.id("purchase of the Client");
        eventually(() -> assertThat(purchasesPage.cell(id, "unit-price")).isEqualTo(price));
    }

    @Then("My Purchases has no Edit or Cancel button")
    public void checkNoButtons() {
        assertThat(purchasesPage.rowCount()).isPositive();
        assertThat(purchasesPage.rowButtonCount()).isZero();
    }

    /** Checks both rules before it fails, so the report shows both bugs. */
    @Then("My Purchases shows only the Client's own purchase of {string}, with the date in Sri Lanka time")
    public void checkOwnPurchase(String plant) {
        int id = world.id("purchase of the Client");
        String utc = world.api(Actor.CLIENT).getOk("/api/client/purchases?size=100")
                .getString("data.content.find { it.id == " + id + " }.purchaseDate");
        SoftAssertions soft = new SoftAssertions();
        soft.assertThat(purchasesPage.cell(id, "date")).as("purchase date").isEqualTo(Dates.dateTime(utc));
        soft.assertThat(purchasesPage.plants()).as("purchases, without Jane's Areca Palm").containsExactly(plant);
        soft.assertAll();
    }
}
