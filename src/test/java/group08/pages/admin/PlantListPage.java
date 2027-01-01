package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/plants (SRS 6.4.1) */
public class PlantListPage extends BasePage {
    private static final By ADD = testId("add-plant");
    private static final By SEARCH = testId("plant-search");
    private static final By SEARCH_BUTTON = testId("plant-search-button");
    private static final By CATEGORY_FILTER = testId("plant-category-filter");
    private static final By HEADERS = By.cssSelector("[data-testid='plants-table'] thead th");
    private static final By ROWS = By.cssSelector("#plants-body tr[data-id]");
    private static final By NAMES = By.cssSelector("#plants-body .plant-name");
    private static final By PRICES = By.cssSelector("#plants-body .plant-price");
    private static final By LOW_BADGES = By.cssSelector("#plants-body .badge-low");
    private static final By EDIT_BUTTONS = By.cssSelector("#plants-body a.btn-edit");
    private static final By DELETE_BUTTONS = By.cssSelector("#plants-body button.btn-delete");
    private static final By EMPTY = testId("plants-empty");
    private static final By NAME = By.className("plant-name");

    public PlantListPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/plants");
    }

    public void clickAdd() {
        click(ADD);
    }

    public void search(String text) {
        type(SEARCH, text);
        click(SEARCH_BUTTON);
    }

    public void filterByCategory(String option) {
        select(CATEGORY_FILTER, option);
    }

    /** @param column Name, Price or Quantity */
    public void sortBy(String column) {
        click(By.xpath("//*[@data-testid='plants-table']//thead//button[contains(., '" + column + "')]"));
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

    public List<String> prices() {
        return texts(PRICES);
    }

    public String priceOf(String name) {
        return cell(name, "plant-price");
    }

    public String quantityOf(String name) {
        return cell(name, "quantity-value");
    }

    public String mainCategoryOf(String name) {
        return cell(name, "category-main");
    }

    public String subCategoryOf(String name) {
        return cell(name, "category-sub");
    }

    /** True if the plant has a yellow "Low" badge. */
    public boolean isLow(String name) {
        return row(ROWS, NAME, name).findElements(By.className("badge-low")).stream()
                .anyMatch(badge -> textOf(badge).equals("Low") && classOf(badge).contains("text-bg-warning"));
    }

    public int lowBadgeCount() {
        return findAll(LOW_BADGES).size();
    }

    public int editButtonCount() {
        return findAll(EDIT_BUTTONS).size();
    }

    public int deleteButtonCount() {
        return findAll(DELETE_BUTTONS).size();
    }

    public List<String> categoryFilterOptions() {
        return options(CATEGORY_FILTER);
    }

    public String emptyMessage() {
        return text(EMPTY);
    }

    private String cell(String name, String className) {
        return textOf(row(ROWS, NAME, name).findElement(By.className(className)));
    }
}
