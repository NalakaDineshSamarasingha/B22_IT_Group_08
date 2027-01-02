package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.components.ClientHeader;
import group08.pages.client.CatalogPage;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;
import java.util.Map;
import org.assertj.core.api.SoftAssertions;

/** Module M6 - Plant Catalog (225097L). */
public class CatalogSteps {
    private static final Map<String, String> COLORS =
            Map.of("green", "text-bg-success", "orange", "badge-orange", "red", "text-bg-danger");
    private final World world;
    private final CatalogPage catalogPage;
    private final ClientHeader header;

    public CatalogSteps(World world) {
        this.world = world;
        this.catalogPage = new CatalogPage(world.browser);
        this.header = new ClientHeader(world.browser);
    }

    // ---- API ----

    @Then("no plant in the response has the field {string}")
    public void checkMissingField(String field) {
        assertThat(world.response.jsonPath().<Map<String, Object>>getList("data.content"))
                .isNotEmpty().allSatisfy(plant -> assertThat(plant).doesNotContainKey(field));
    }

    // ---- UI ----

    @When("the visitor opens the catalog")
    public void open() {
        catalogPage.open();
    }

    @When("the visitor searches the catalog for {string}")
    public void search(String text) {
        catalogPage.search(text);
    }

    @When("the visitor filters the catalog by {string}")
    public void filter(String category) {
        catalogPage.filterByCategory(category);
    }

    @When("the visitor sorts the catalog by {string}")
    public void sortBy(String option) {
        catalogPage.sortBy(option);
    }

    @When("the visitor goes to page {int} of the catalog")
    public void goToPage(int number) {
        catalogPage.goToPage(number);
    }

    @Then("the catalog title is {string}")
    public void checkTitle(String title) {
        eventually(() -> assertThat(header.title()).isEqualTo(title));
    }

    @Then("the header shows {list}, but not {list}")
    public void checkHeader(List<String> shown, List<String> hidden) {
        eventually(() -> assertThat(shown).allSatisfy(name -> assertThat(header.shows(name)).as(name).isTrue()));
        assertThat(hidden).allSatisfy(name -> assertThat(header.shows(name)).as(name).isFalse());
    }

    @Then("the header shows the username {string}")
    public void checkUsername(String username) {
        eventually(() -> assertThat(header.username()).isEqualTo(username));
    }

    @Then("the catalog shows {list}")
    public void checkNames(List<String> names) {
        eventually(() -> assertThat(catalogPage.names()).isEqualTo(names));
    }

    @Then("the catalog shows the prices {list}")
    public void checkPrices(List<String> prices) {
        eventually(() -> assertThat(catalogPage.prices()).isEqualTo(prices));
    }

    @Then("the catalog summary is {string}")
    public void checkSummary(String summary) {
        eventually(() -> assertThat(catalogPage.summary()).isEqualTo(summary));
    }

    @Then("the card of {string} shows {string}, {string} and {string}")
    public void checkCard(String plant, String category, String price, String badge) {
        eventually(() -> {
            assertThat(catalogPage.categoryOf(plant)).isEqualTo(category);
            assertThat(catalogPage.priceOf(plant)).isEqualTo(price);
            assertThat(catalogPage.badgeOf(plant)).isEqualTo(badge);
        });
    }

    @Then("the catalog page has {int} Buy buttons")
    public void checkBuyButtons(int count) {
        assertThat(catalogPage.buyButtonCount()).isEqualTo(count);
    }

    /** Checks all plants before it fails, so the report lists every wrong badge and button. */
    @Then("the stock badges and Buy buttons are:")
    public void checkBadges(DataTable table) {
        eventually(() -> assertThat(catalogPage.names()).hasSize(table.asMaps().size()));
        SoftAssertions soft = new SoftAssertions();
        for (Map<String, String> row : table.asMaps()) {
            String plant = row.get("plant");
            soft.assertThat(catalogPage.badgeOf(plant)).as("badge of " + plant).isEqualTo(row.get("badge"));
            soft.assertThat(catalogPage.badgeClassOf(plant)).as("badge color of " + plant).contains(COLORS.get(row.get("color")));
            soft.assertThat(catalogPage.canBuy(plant)).as("Buy button of " + plant + " is enabled")
                    .isEqualTo(row.get("Buy button").equals("enabled"));
        }
        soft.assertAll();
    }

    @Then("the catalog category filter has the options {list}")
    public void checkFilterOptions(List<String> options) {
        eventually(() -> assertThat(catalogPage.categoryFilterOptions()).isEqualTo(options));
    }

    @Then("the catalog is empty with the message {string}")
    public void checkEmpty(String message) {
        eventually(() -> assertThat(catalogPage.emptyMessage()).isEqualTo(message));
    }
}
