package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/users (SRS 6.6) */
public class UserListPage extends BasePage {
    private static final By SEARCH = testId("user-search");
    private static final By SEARCH_BUTTON = testId("user-search-button");
    private static final By STATUS_FILTER = testId("user-status-filter");
    private static final By HEADERS = By.cssSelector("[data-testid='users-table'] thead th");
    private static final By ROWS = By.cssSelector("#users-body tr[data-id]");
    private static final By USERNAMES = By.cssSelector("#users-body .user-username");
    private static final By REGISTERED_DATES = By.cssSelector("#users-body .user-registered");
    private static final By ACTIONS = By.cssSelector("#users-body tr[data-id] button, #users-body tr[data-id] a");
    private static final By EMPTY = testId("users-empty");
    private static final By USERNAME = By.className("user-username");
    private static final By STATUS_BADGE = By.cssSelector(".user-status .badge");
    private static final By ACTION = By.tagName("button");

    public UserListPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/admin/users");
    }

    public void search(String text) {
        type(SEARCH, text);
        click(SEARCH_BUTTON);
    }

    public void filterByStatus(String status) {
        select(STATUS_FILTER, status);
    }

    /** Clicks the Activate or Deactivate button of a user. */
    public void clickAction(String username) {
        clickInRow(ROWS, USERNAME, username, ACTION);
    }

    public List<String> headers() {
        return texts(HEADERS);
    }

    public List<String> usernames() {
        return texts(USERNAMES);
    }

    public List<String> registeredDates() {
        return texts(REGISTERED_DATES);
    }

    public List<String> actions() {
        return texts(ACTIONS);
    }

    public String statusOf(String username) {
        return textOf(row(ROWS, USERNAME, username).findElement(STATUS_BADGE));
    }

    /** The CSS class gives the badge its color: text-bg-success is green, text-bg-secondary is grey. */
    public String statusClassOf(String username) {
        return classOf(row(ROWS, USERNAME, username).findElement(STATUS_BADGE));
    }

    public String actionOf(String username) {
        return textOf(row(ROWS, USERNAME, username).findElement(ACTION));
    }

    public String searchHint() {
        return find(SEARCH).getDomAttribute("placeholder");
    }

    public String emptyMessage() {
        return text(EMPTY);
    }
}
