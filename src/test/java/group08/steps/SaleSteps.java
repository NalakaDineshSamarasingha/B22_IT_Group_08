package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.pages.admin.PlantListPage;
import group08.pages.admin.SaleListPage;
import group08.pages.admin.SellPlantPage;
import group08.support.Actor;
import group08.support.Dates;
import group08.support.World;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;
import java.util.regex.Pattern;

/** Module M5 - Admin Sales (225084U): UI steps. */
public class SaleSteps {
    private final World world;
    private final SaleListPage listPage;
    private final SellPlantPage sellPage;

    public SaleSteps(World world) {
        this.world = world;
        this.listPage = new SaleListPage(world.browser);
        this.sellPage = new SellPlantPage(world.browser);
    }

    // ---- Sales list ----

    @When("the Admin opens the Sales list")
    public void openList() {
        listPage.open();
    }

    @When("the Admin filters the Sales list by customer type {string}")
    public void filter(String type) {
        listPage.filterByCustomerType(type);
    }

    @When("the Admin searches for sales from {string} to {string}")
    public void searchDates(String from, String to) {
        listPage.searchSold(from, to);
    }

    @When("the Admin clicks Sell Plant")
    public void clickSellPlant() {
        listPage.clickSellPlant();
    }

    @When("the Admin clicks Delete for the sale of {string} to {string}")
    public void clickDelete(String plant, String customer) {
        listPage.clickDelete(plant, customer);
    }

    @Then("the Sales list has the columns {list}")
    public void checkColumns(List<String> columns) {
        eventually(() -> assertThat(listPage.headers()).isEqualTo(columns));
    }

    @Then("the Sales list shows the customers {list}")
    public void checkCustomers(List<String> customers) {
        eventually(() -> assertThat(listPage.customers()).isEqualTo(customers));
    }

    @Then("only the customer {string} has a grey badge")
    public void checkBadge(String customer) {
        assertThat(listPage.greyBadges()).containsExactly(customer);
    }

    @Then("the Sales list shows the quantities {list}")
    public void checkQuantities(List<String> quantities) {
        eventually(() -> assertThat(listPage.quantities()).isEqualTo(quantities));
    }

    @Then("the Sales list shows the total prices {list}")
    public void checkTotals(List<String> totals) {
        eventually(() -> assertThat(listPage.totals()).isEqualTo(totals));
    }

    @Then("the Sales list shows the sold dates in Sri Lanka time")
    public void checkDates() {
        List<String> dates = world.api(Actor.ADMIN).getOk("/api/admin/sales").<String>getList("data.content.soldDate")
                .stream().map(Dates::dateTime).toList();
        eventually(() -> assertThat(listPage.dates()).isEqualTo(dates));
    }

    @Then("the Sold to error is {string}")
    public void checkSoldToError(String error) {
        eventually(() -> assertThat(listPage.soldToError()).isEqualTo(error));
    }

    @Then("the Sales list is empty with the message {string}")
    public void checkEmpty(String message) {
        eventually(() -> assertThat(listPage.emptyMessage()).isEqualTo(message));
    }

    @Then("the Plants page shows the quantity {string} for {string}")
    public void checkQuantity(String quantity, String plant) {
        PlantListPage plantsPage = new PlantListPage(world.browser);
        plantsPage.open();
        eventually(() -> assertThat(plantsPage.quantityOf(plant)).isEqualTo(quantity));
    }

    // ---- Sell Plant ----

    @When("the Admin opens the Sell Plant page")
    public void openSell() {
        sellPage.open();
    }

    @When("the Admin selects {string} and types the quantity {string}")
    public void fill(String plant, String quantity) {
        sellPage.fill(plant, quantity);
    }

    @When("the Admin clicks Sell")
    public void clickSell() {
        sellPage.clickSell();
    }

    @Then("the plants to sell are {list}")
    public void checkOptions(List<String> options) {
        eventually(() -> assertThat(sellPage.plantOptions()).isEqualTo(options));
    }

    @Then("the sale summary is: unit price {string} × {string} = total {string}")
    public void checkSummary(String unitPrice, String quantity, String total) {
        String expected = "Unit price\\s*%s\\s*×\\s*%s\\s*=\\s*Total\\s*%s"
                .formatted(Pattern.quote(unitPrice), quantity, Pattern.quote(total));
        eventually(() -> assertThat(sellPage.summary()).containsPattern(expected));
    }

    @Then("the sell quantity error is {string}")
    public void checkQuantityError(String error) {
        eventually(() -> assertThat(sellPage.quantityError()).isEqualTo(error));
    }
}
