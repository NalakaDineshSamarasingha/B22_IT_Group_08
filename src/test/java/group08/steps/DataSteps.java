package group08.steps;

import static org.assertj.core.api.Assertions.assertThat;

import group08.support.Actor;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import java.math.BigDecimal;
import java.util.Map;

/** Prepares test data through the API. The ID of everything created is saved under its name, e.g. {Indoor}. */
public class DataSteps {
    private final World world;

    public DataSteps(World world) {
        this.world = world;
    }

    @Given("the categories:")
    public void categories(DataTable table) {
        for (Map<String, String> row : table.asMaps()) {
            category(row.get("name"), row.get("parent"));
        }
    }

    /** Indoor and Outdoor, and Ferns under Indoor. */
    @Given("the standard categories")
    public void standardCategories() {
        category("Indoor", null);
        category("Outdoor", null);
        category("Ferns", "Indoor");
    }

    @Given("the plants:")
    public void plants(DataTable table) {
        for (Map<String, String> row : table.asMaps()) {
            plant(row.get("name"), row.get("category"), row.get("price"), row.get("stock"));
        }
    }

    /** Boston Fern under Indoor > Ferns, price 25.00, stock 10. */
    @Given("the standard plant Boston Fern")
    public void bostonFern() {
        standardCategories();
        plant("Boston Fern", "Ferns", "25.00", "10");
    }

    /** Boston Fern (stock 10), Areca Palm (stock 3) and Aloe Vera (out of stock), each in its own sub-category. */
    @Given("the standard catalog")
    public void standardCatalog() {
        bostonFern();
        category("Palms", "Indoor");
        category("Cactus", "Outdoor");
        plant("Areca Palm", "Palms", "40.00", "3");
        plant("Aloe Vera", "Cactus", "12.50", "0");
    }

    /** Saves the ID of the sale as {last sale}. */
    @Given("the Admin has sold {int} {string}")
    public void adminHasSold(int quantity, String plant) {
        order(Actor.ADMIN, "/api/admin/sales", quantity, plant);
    }

    /** Saves the ID of the purchase as {last sale}, and as {purchase of the Client} or {purchase of Jane}. */
    @Given("{actor} has bought {int} {string}")
    public void hasBought(Actor actor, int quantity, String plant) {
        order(actor, "/api/client/purchases", quantity, plant);
        world.save(actor == Actor.JANE ? "purchase of Jane" : "purchase of the Client", world.id("last sale"));
    }

    @Given("the stock of {string} is set to {int}")
    public void setStock(String plant, int quantity) {
        world.data().updatePlant(world.id(plant), Map.of("quantity", quantity));
    }

    @Given("the price of {string} is changed to {bigdecimal}")
    public void setPrice(String plant, BigDecimal price) {
        world.data().updatePlant(world.id(plant), Map.of("price", price));
    }

    @Then("the stock of {string} is {int}")
    public void checkStock(String plant, int quantity) {
        assertThat(world.data().stockOf(world.id(plant))).as("stock of " + plant).isEqualTo(quantity);
    }

    /** Jane is the Client "jane_doe". Her ID is saved as {Jane}. */
    @Given("Jane is an active Client")
    public void janeIsActive() {
        world.save("Jane", world.session(Actor.JANE).userId());
    }

    @Given("Jane is an inactive Client")
    public void janeIsInactive() {
        janeIsActive();
        world.users().setStatus("jane_doe", "INACTIVE");
    }

    @Then("the status of user {string} is {string}")
    public void checkUserStatus(String username, String status) {
        assertThat(world.users().statusOf(username)).as("status of " + username).isEqualTo(status);
    }

    private void category(String name, String parent) {
        world.save(name, world.data().category(name, parent == null ? null : world.id(parent)));
    }

    private void plant(String name, String category, String price, String stock) {
        world.save(name, world.data().plant(name, world.id(category), new BigDecimal(price), Integer.parseInt(stock)));
    }

    private void order(Actor actor, String path, int quantity, String plant) {
        world.save("last sale", world.api(actor)
                .sendOk("POST", path, Map.of("plantId", world.id(plant), "quantity", quantity)).getInt("data.id"));
    }
}
