package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.pages.admin.CategoryFormPage;
import group08.pages.admin.CategoryListPage;
import group08.support.World;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;

/** Module M3 - Category Management (224022X): UI steps. */
public class CategorySteps {
    private final World world;
    private final CategoryListPage listPage;
    private final CategoryFormPage formPage;

    public CategorySteps(World world) {
        this.world = world;
        this.listPage = new CategoryListPage(world.browser);
        this.formPage = new CategoryFormPage(world.browser);
    }

    // ---- Category list ----

    @When("the Admin opens the Category list")
    public void openList() {
        listPage.open();
    }

    @When("the Admin searches the Category list for {string}")
    public void search(String text) {
        listPage.search(text);
    }

    @When("the Admin resets the Category list")
    public void reset() {
        listPage.clickReset();
    }

    @When("the Admin filters the Category list by parent {string}")
    public void filterByParent(String parent) {
        listPage.filterByParent(parent);
    }

    @When("the Admin sorts the Category list by {string}")
    public void sortBy(String column) {
        listPage.sortBy(column);
    }

    @When("the Admin goes to page {int} of the Category list")
    public void goToPage(int number) {
        listPage.goToPage(number);
    }

    @When("the Admin clicks Add Category")
    public void clickAdd() {
        listPage.clickAdd();
    }

    @When("the Admin clicks Delete for the category {string}")
    public void clickDelete(String name) {
        listPage.clickDelete(name);
    }

    @Then("the Category list shows {list}")
    public void checkNames(List<String> names) {
        eventually(() -> assertThat(listPage.names()).isEqualTo(names));
    }

    @Then("the Category list has the columns {list}")
    public void checkColumns(List<String> columns) {
        eventually(() -> assertThat(listPage.headers()).isEqualTo(columns));
    }

    @Then("the Category list shows {string} as the parent of {string}")
    public void checkParent(String parent, String name) {
        eventually(() -> assertThat(listPage.parentOf(name)).isEqualTo(parent));
    }

    @Then("the Category list summary is {string}")
    public void checkSummary(String summary) {
        eventually(() -> assertThat(listPage.summary()).isEqualTo(summary));
    }

    @Then("all {int} categories on the page have an Edit and a Delete button")
    public void checkButtons(int count) {
        assertThat(listPage.editButtonCount()).isEqualTo(count);
        assertThat(listPage.deleteButtonCount()).isEqualTo(count);
    }

    @Then("the parent filter has the options {list}")
    public void checkFilterOptions(List<String> options) {
        eventually(() -> assertThat(listPage.parentFilterOptions()).isEqualTo(options));
    }

    @Then("the parent filter is back to All")
    public void checkFilterIsReset() {
        eventually(() -> assertThat(listPage.selectedParent()).isEmpty());
    }

    @Then("the category search box is empty")
    public void checkSearchIsEmpty() {
        eventually(() -> assertThat(listPage.searchText()).as("text in the search box").isEmpty());
    }

    // ---- Add and Edit Category ----

    @When("the Admin opens the Add Category page")
    public void openAdd() {
        formPage.openAdd();
    }

    @When("the Admin opens the Edit page of the category {string}")
    public void openEdit(String name) {
        formPage.openEdit(world.id(name));
        eventually(() -> assertThat(formPage.name()).isEqualTo(name)); // the form is loaded
    }

    @When("the Admin opens the Edit page of category ID {int}")
    public void openEdit(int id) {
        formPage.openEdit(id);
    }

    @When("the Admin types the category name {string}")
    public void typeName(String name) {
        formPage.typeName(name);
    }

    @When("the Admin saves the category name {string}")
    public void save(String name) {
        formPage.typeName(name);
        formPage.clickSave();
    }

    @When("the Admin saves the category name {string} under the parent {string}")
    public void save(String name, String parent) {
        formPage.typeName(name);
        formPage.selectParent(parent);
        formPage.clickSave();
    }

    @When("the Admin cancels the category form")
    public void cancel() {
        formPage.clickCancel();
    }

    @When("the Admin clicks Back to categories")
    public void clickBack() {
        formPage.clickBack();
    }

    @Then("the category name error is {string}")
    public void checkNameError(String error) {
        eventually(() -> {
            assertThat(formPage.isNameErrorShown()).as("name error is visible").isTrue();
            assertThat(formPage.nameError()).isEqualTo(error);
        });
    }

    @Then("the parent dropdown has the options {list}")
    public void checkParentOptions(List<String> options) {
        eventually(() -> assertThat(formPage.parentOptions()).isEqualTo(options));
    }

    @Then("{string} is shown instead of the category form")
    public void checkNotFound(String message) {
        eventually(() -> assertThat(formPage.notFoundMessage()).isEqualTo(message));
        assertThat(formPage.isShown()).as("form is visible").isFalse();
    }
}
