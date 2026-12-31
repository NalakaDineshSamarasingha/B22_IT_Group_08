package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.pages.admin.PlantFormPage;
import group08.pages.admin.PlantListPage;
import group08.support.Actor;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Module M4 - Plant Management (225079J). */
public class PlantSteps {
    private final World world;
    private final PlantListPage listPage;
    private final PlantFormPage formPage;

    public PlantSteps(World world) {
        this.world = world;
        this.listPage = new PlantListPage(world.browser);
        this.formPage = new PlantFormPage(world.browser);
    }

    @Then("no plant named {string} was created")
    public void checkNotCreated(String name) {
        assertThat(world.api(Actor.ADMIN).getOk("/api/admin/plants?search=" + name).getInt("data.totalElements")).isZero();
    }

    // ---- Plants list ----

    @When("the Admin opens the Plants list")
    public void openList() {
        listPage.open();
    }

    @When("the Admin searches the Plants list for {string}")
    public void search(String text) {
        listPage.search(text);
    }

    @When("the Admin filters the Plants list by category {string}")
    public void filter(String category) {
        listPage.filterByCategory(category);
    }

    @When("the Admin sorts the Plants list by {string}")
    public void sortBy(String column) {
        listPage.sortBy(column);
    }

    @When("the Admin clicks Add Plant")
    public void clickAdd() {
        listPage.clickAdd();
    }

    @When("the Admin clicks Delete for the plant {string}")
    public void clickDelete(String name) {
        listPage.clickDelete(name);
    }

    @Then("the Plants list shows {list}")
    public void checkNames(List<String> names) {
        eventually(() -> assertThat(listPage.names()).isEqualTo(names));
    }

    @Then("the Plants list has the columns {list}")
    public void checkColumns(List<String> columns) {
        eventually(() -> assertThat(listPage.headers()).isEqualTo(columns));
    }

    @Then("the Plants list shows the prices {list}")
    public void checkPrices(List<String> prices) {
        eventually(() -> assertThat(listPage.prices()).isEqualTo(prices));
    }

    @Then("the plant {string} is listed in {string} under {string}")
    public void checkCategory(String name, String subCategory, String mainCategory) {
        eventually(() -> {
            assertThat(listPage.subCategoryOf(name)).isEqualTo(subCategory);
            assertThat(listPage.mainCategoryOf(name)).isEqualTo(mainCategory);
        });
    }

    @Then("the plant {string} is listed with price {string} and quantity {string}")
    public void checkPlant(String name, String price, String quantity) {
        eventually(() -> {
            assertThat(listPage.priceOf(name)).isEqualTo(price);
            assertThat(listPage.quantityOf(name)).isEqualTo(quantity);
        });
    }

    @Then("all {int} plants on the page have an Edit and a Delete button")
    public void checkButtons(int count) {
        assertThat(listPage.editButtonCount()).isEqualTo(count);
        assertThat(listPage.deleteButtonCount()).isEqualTo(count);
    }

    @Then("the plant {string} has a yellow Low badge")
    public void checkLow(String name) {
        eventually(() -> assertThat(listPage.isLow(name)).as(name + " has a Low badge").isTrue());
    }

    @Then("the plant {string} has no Low badge")
    public void checkNotLow(String name) {
        eventually(() -> assertThat(listPage.isLow(name)).as(name + " has a Low badge").isFalse());
    }

    @Then("the plant category filter has the options {list}")
    public void checkFilterOptions(List<String> options) {
        eventually(() -> assertThat(listPage.categoryFilterOptions()).isEqualTo(options));
    }

    @Then("the Plants list is empty with the message {string}")
    public void checkEmpty(String message) {
        eventually(() -> assertThat(listPage.emptyMessage()).isEqualTo(message));
    }

    // ---- Add and Edit Plant ----

    @When("the Admin opens the Add Plant page")
    public void openAdd() {
        formPage.openAdd();
    }

    @When("the Admin opens the Edit page of the plant {string}")
    public void openEdit(String name) {
        formPage.openEdit(world.id(name));
        eventually(() -> assertThat(formPage.name()).isEqualTo(name)); // the form is loaded
    }

    /** The table has a row for each field to fill in. Quotes keep spaces: " boston fern ". */
    @When("the Admin saves the plant form with:")
    public void save(DataTable table) {
        Map<String, String> values = new LinkedHashMap<>();
        table.asMap().forEach((field, text) -> values.put(field, text.replace("\"", "")));
        formPage.fill(values);
        formPage.clickSave();
    }

    @When("the Admin saves the empty plant form")
    public void saveEmpty() {
        formPage.clickSave();
    }

    @Then("the plant form shows the {word} error {string}")
    public void checkError(String field, String error) {
        eventually(() -> assertThat(formPage.error(field)).isEqualTo(error));
    }

    @Then("the category dropdown has the options {list}")
    public void checkCategoryOptions(List<String> options) {
        eventually(() -> assertThat(formPage.categoryOptions()).isEqualTo(options));
    }

    @Then("the options {list} are grouped under {string}")
    public void checkGroup(List<String> options, String mainCategory) {
        assertThat(formPage.categoryGroups()).containsExactly(mainCategory);
        assertThat(formPage.groupedOptions()).isEqualTo(options);
    }
}
