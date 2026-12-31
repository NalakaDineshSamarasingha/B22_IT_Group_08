package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.components.ClientHeader;
import group08.components.ConfirmDialog;
import group08.pages.admin.UserListPage;
import group08.pages.client.ClientLoginPage;
import group08.pages.client.PurchasesPage;
import group08.support.Actor;
import group08.support.Browser;
import group08.support.Dates;
import group08.support.World;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

/** Module M2 - User Management (225017U). */
public class UserSteps {
    private static final Map<String, String> COLORS = Map.of("green", "text-bg-success", "grey", "text-bg-secondary");
    private final World world;
    private final UserListPage usersPage;
    private Browser janesBrowser;

    public UserSteps(World world) {
        this.world = world;
        this.usersPage = new UserListPage(world.browser);
    }

    // ---- API ----

    @Then("the users in the response are Clients only, newest first")
    public void checkOrder() {
        assertThat(world.response.jsonPath().<String>getList("data.content.role")).containsOnly("CLIENT");
        List<Instant> dates = world.response.jsonPath().<String>getList("data.content.registeredAt")
                .stream().map(Instant::parse).toList();
        assertThat(dates).isSortedAccordingTo(Comparator.reverseOrder());
    }

    @Then("the users in the response include {string}, but not {string}")
    public void checkUsernames(String included, String missing) {
        assertThat(world.response.jsonPath().<String>getList("data.content.username"))
                .contains(included).doesNotContain(missing);
    }

    @Then("all users in the response have the status {string}")
    public void checkStatuses(String status) {
        assertThat(world.response.jsonPath().<String>getList("data.content.status")).containsOnly(status);
    }

    // ---- UI: user list ----

    @When("the Admin opens the Users page")
    public void open() {
        usersPage.open();
    }

    @When("the Admin searches the users for {string}")
    public void search(String text) {
        usersPage.search(text);
    }

    @When("the Admin filters the users by status {string}")
    public void filter(String status) {
        usersPage.filterByStatus(status);
    }

    @When("the Admin clicks {string} for the user {string}")
    public void clickAction(String action, String username) {
        eventually(() -> assertThat(usersPage.actionOf(username)).isEqualTo(action));
        usersPage.clickAction(username);
    }

    @Then("the user table has the columns {list}")
    public void checkColumns(List<String> columns) {
        eventually(() -> assertThat(usersPage.headers()).isEqualTo(columns));
    }

    @Then("the user search box has the hint {string}")
    public void checkHint(String hint) {
        assertThat(usersPage.searchHint()).isEqualTo(hint);
    }

    @Then("the user table shows the newest users first, with dates in Sri Lanka time")
    public void checkRows() {
        List<Map<String, Object>> users = world.api(Actor.ADMIN).getOk("/api/admin/users").getList("data.content");
        eventually(() -> {
            assertThat(usersPage.usernames()).isEqualTo(users.stream().map(user -> user.get("username")).toList());
            assertThat(usersPage.registeredDates())
                    .isEqualTo(users.stream().map(user -> Dates.date((String) user.get("registeredAt"))).toList());
        });
    }

    @Then("the user table shows only {string}")
    public void checkOnlyUser(String username) {
        eventually(() -> assertThat(usersPage.usernames()).containsExactly(username));
    }

    @Then("the user table does not show {string}")
    public void checkUserIsMissing(String username) {
        // the list is reloaded in the background: wait until it is filtered
        eventually(() -> assertThat(world.browser.path()).contains("search="));
        eventually(() -> assertThat(usersPage.usernames()).doesNotContain(username));
    }

    @Then("the user table is empty with the message {string}")
    public void checkEmpty(String message) {
        eventually(() -> assertThat(usersPage.emptyMessage()).isEqualTo(message));
    }

    @Then("the user {string} has a {word} {string} badge")
    public void checkBadge(String username, String color, String status) {
        eventually(() -> {
            assertThat(usersPage.statusOf(username)).isEqualTo(status);
            assertThat(usersPage.statusClassOf(username)).contains(COLORS.get(color));
        });
    }

    @Then("the user {string} has the button {string}")
    public void checkAction(String username, String action) {
        eventually(() -> assertThat(usersPage.actionOf(username)).isEqualTo(action));
    }

    @Then("each user has exactly one button: Activate or Deactivate")
    public void checkActions() {
        eventually(() -> assertThat(usersPage.usernames()).isNotEmpty());
        assertThat(usersPage.actions()).hasSameSizeAs(usersPage.usernames())
                .allSatisfy(action -> assertThat(action).isIn("Activate", "Deactivate"));
    }

    @Then("no dialog is shown")
    public void checkNoDialog() {
        assertThat(new ConfirmDialog(world.browser).isShown()).isFalse();
    }

    /** Checks for 2 seconds, because a wrong request could still be on its way. */
    @Then("the user {string} stays {string}")
    public void checkStatusStays(String username, String status) throws InterruptedException {
        for (int i = 0; i < 10; i++) {
            assertThat(world.users().statusOf(username)).as("status of " + username).isEqualTo(status);
            Thread.sleep(200);
        }
    }

    // ---- UI: Jane in another browser ----

    @Given("Jane has My Purchases open in another browser")
    public void openJanesBrowser() {
        janesBrowser = world.extraBrowser();
        janesBrowser.logIn(world.session(Actor.JANE));
        new PurchasesPage(janesBrowser).open();
        eventually(() -> assertThat(new ClientHeader(janesBrowser).username()).isEqualTo("jane_doe"));
    }

    @When("Jane refreshes the page")
    public void refreshJanesBrowser() {
        janesBrowser.driver().navigate().refresh();
    }

    @Then("Jane is sent to the login page with the message {string}")
    public void checkJaneIsLoggedOut(String message) {
        eventually(() -> {
            assertThat(janesBrowser.path()).startsWith("/client/login");
            assertThat(new ClientLoginPage(janesBrowser).alert()).isEqualTo(message);
        });
    }
}
