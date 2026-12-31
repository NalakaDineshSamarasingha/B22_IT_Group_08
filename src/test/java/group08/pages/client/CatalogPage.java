package group08.pages.client;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;

/** /client/plants (SRS 7.3) */
public class CatalogPage extends BasePage {
    private static final By SEARCH = testId("catalog-search");
    private static final By SEARCH_BUTTON = testId("catalog-search-button");
    private static final By CATEGORY_FILTER = testId("catalog-category-filter");
    private static final By SORT = testId("catalog-sort");
    private static final By CARDS = By.className("plant-card");
    private static final By NAME = By.className("plant-name");
    private static final By NAMES = By.cssSelector(".plant-card .plant-name");
    private static final By PRICES = By.cssSelector(".plant-card .plant-price");
    private static final By BUY_BUTTONS = By.cssSelector(".plant-card button[aria-label^='Buy ']");
    private static final By BUY = By.cssSelector("button[aria-label^='Buy ']");
    private static final By BADGE = By.className("stock-badge");
    private static final By SUMMARY = testId("list-summary");
    private static final By EMPTY = testId("catalog-empty");

    public CatalogPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/client/plants");
    }

    public void openPlant(String name) {
        clickInRow(CARDS, NAME, name, NAME);
    }

    public void search(String text) {
        type(SEARCH, text);
        click(SEARCH_BUTTON);
    }

    public void filterByCategory(String option) {
        select(CATEGORY_FILTER, option);
    }

    public void sortBy(String option) {
        select(SORT, option);
    }

    public void goToPage(int number) {
        click(By.cssSelector("button[aria-label='Page " + number + "']"));
    }

    public List<String> names() {
        return texts(NAMES);
    }

    public List<String> prices() {
        return texts(PRICES);
    }

    public String categoryOf(String plant) {
        return textOf(card(plant).findElement(By.className("plant-category")));
    }

    public String priceOf(String plant) {
        return textOf(card(plant).findElement(By.className("plant-price")));
    }

    public String badgeOf(String plant) {
        return textOf(card(plant).findElement(BADGE));
    }

    /** The CSS class gives the badge its color, e.g. text-bg-success is green. */
    public String badgeClassOf(String plant) {
        return classOf(card(plant).findElement(BADGE));
    }

    public boolean canBuy(String plant) {
        return card(plant).findElement(BUY).isEnabled();
    }

    public int buyButtonCount() {
        return findAll(BUY_BUTTONS).size();
    }

    public List<String> categoryFilterOptions() {
        return options(CATEGORY_FILTER);
    }

    public String summary() {
        return text(SUMMARY);
    }

    public String emptyMessage() {
        return text(EMPTY);
    }

    private WebElement card(String plant) {
        return row(CARDS, NAME, plant);
    }
}
