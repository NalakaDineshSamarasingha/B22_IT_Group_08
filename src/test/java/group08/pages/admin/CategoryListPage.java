package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/categories (SRS 6.3.1) */
public class CategoryListPage extends BasePage {
    private static final By ADD = testId("add-category");
    private static final By SEARCH = testId("category-search");
    private static final By SEARCH_BUTTON = testId("category-search-button");
    private static final By RESET_BUTTON = testId("category-reset-button");
    private static final By PARENT_FILTER = testId("category-parent-filter");
    private static final By HEADERS = By.cssSelector("[data-testid='categories-table'] thead th");
    private static final By ROWS = By.cssSelector("#categories-body tr[data-id]");
    private static final By NAMES = By.cssSelector("#categories-body .category-name");
    private static final By EDIT_BUTTONS = By.cssSelector("#categories-body a.btn-edit");
    private static final By DELETE_BUTTONS = By.cssSelector("#categories-body button.btn-delete");
    private static final By SUMMARY = testId("list-summary");
    private static final By NAME = By.className("category-name");

    public CategoryListPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/categories");
    }

    public void clickAdd() {
        click(ADD);
    }

    public void search(String text) {
        type(SEARCH, text);
        click(SEARCH_BUTTON);
    }

    public void clickReset() {
        click(RESET_BUTTON);
    }

    public void filterByParent(String parent) {
        select(PARENT_FILTER, parent);
    }

    /** @param column ID, Name or Parent */
    public void sortBy(String column) {
        click(By.xpath("//*[@data-testid='categories-table']//thead//button[contains(., '" + column + "')]"));
    }

    public void goToPage(int number) {
        click(By.cssSelector("button[aria-label='Page " + number + "']"));
    }

    public void clickDelete(String name) {
        clickInRow(ROWS, NAME, name, By.className("btn-delete"));
    }

    public List<String> headers() {
        return texts(HEADERS);
    }

    public List<String> names() {
        return texts(NAMES);
    }

    public String parentOf(String name) {
        return textOf(row(ROWS, NAME, name).findElement(By.className("category-parent")));
    }

    public int editButtonCount() {
        return findAll(EDIT_BUTTONS).size();
    }

    public int deleteButtonCount() {
        return findAll(DELETE_BUTTONS).size();
    }

    public String summary() {
        return text(SUMMARY);
    }

    public String searchText() {
        return value(SEARCH);
    }

    /** The value of the selected parent: empty for "All". */
    public String selectedParent() {
        return value(PARENT_FILTER);
    }

    public List<String> parentFilterOptions() {
        return options(PARENT_FILTER);
    }
}
