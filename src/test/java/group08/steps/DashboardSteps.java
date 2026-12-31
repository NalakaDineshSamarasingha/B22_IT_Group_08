package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.api.UserApi;
import group08.components.AdminMenu;
import group08.pages.admin.DashboardPage;
import group08.pages.admin.PlantListPage;
import group08.pages.admin.SaleListPage;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;
import java.util.Map;
import org.assertj.core.api.SoftAssertions;

/** Module M2 - Admin Dashboard (225017U). */
public class DashboardSteps {
    private final World world;
    private final DashboardPage dashboard;
    private final AdminMenu menu;

    public DashboardSteps(World world) {
        this.world = world;
        this.dashboard = new DashboardPage(world.browser);
        this.menu = new AdminMenu(world.browser);
    }

    // ---- API ----

    /** Users cannot be deleted, so the counts are compared with the user list instead of fixed numbers. */
    @Then("the user counts in the response match the user list")
    public void checkUserCounts() {
        UserApi users = world.users();
        int active = users.count("?status=ACTIVE");
        int inactive = users.count("?status=INACTIVE");
        assertThat(users.find("admin")).as("the list has no Admin").isEmpty();
        assertThat(world.response.jsonPath().getMap("data.users"))
                .isEqualTo(Map.of("total", active + inactive, "active", active, "inactive", inactive));
    }

    // ---- UI ----

    @When("the Admin opens the Dashboard")
    public void open() {
        dashboard.open();
    }

    @Then("Dashboard is the active menu item")
    public void checkMenu() {
        eventually(() -> assertThat(menu.activeItem()).isEqualTo("Dashboard"));
    }

    @Then("the Dashboard has these cards:")
    public void checkCards(DataTable table) {
        List<Map<String, String>> expected = table.asMaps();
        eventually(() -> {
            List<String> cards = dashboard.cards();
            assertThat(cards).hasSameSizeAs(expected);
            for (int i = 0; i < cards.size(); i++) {
                assertThat(cards.get(i)).contains(expected.get(i).get("title"))
                        .contains(expected.get(i).get("numbers").split(", "));
            }
        });
    }

    @Then("the Dashboard links open these pages:")
    public void checkLinks(DataTable table) {
        for (Map<String, String> row : table.asMaps()) {
            dashboard.open();
            dashboard.clickLink(row.get("link"));
            eventually(() -> assertThat(world.browser.path()).as(row.get("link")).isEqualTo(row.get("address")));
        }
    }

    @Then("the Dashboard shows {string} as the number of {string}")
    public void checkNumber(String number, String name) {
        eventually(() -> assertThat(dashboard.number(name)).as(name).isEqualTo(number));
    }

    @Then("the user counts on the Dashboard match the user list")
    public void checkUserNumbers() {
        String active = String.valueOf(world.users().count("?status=ACTIVE"));
        String inactive = String.valueOf(world.users().count("?status=INACTIVE"));
        String total = String.valueOf(world.users().count(""));
        eventually(() -> {
            assertThat(dashboard.number("active users")).isEqualTo(active);
            assertThat(dashboard.number("inactive users")).isEqualTo(inactive);
            assertThat(dashboard.number("total users")).isEqualTo(total);
        });
    }

    @Then("the Plants page shows {int} plants, and {int} of them have a Low badge")
    public void checkLowBadges(int plants, int low) {
        PlantListPage page = new PlantListPage(world.browser);
        page.open();
        eventually(() -> assertThat(page.names()).hasSize(plants));
        assertThat(page.lowBadgeCount()).as("Low badges").isEqualTo(low);
    }

    @Then("the Sales page shows the total prices {list}")
    public void checkSales(List<String> totals) {
        SaleListPage page = new SaleListPage(world.browser);
        page.open();
        eventually(() -> assertThat(page.totals()).isEqualTo(totals));
    }

    /** Checks all pages before it fails, so the report lists every page with a wrong name. */
    @Then("the pages {list} show the application name {string}")
    public void checkAppName(List<String> names, String appName) {
        SoftAssertions soft = new SoftAssertions();
        for (String name : names) {
            menu.open(name);
            eventually(() -> assertThat(menu.title()).isEqualTo(name));
            soft.assertThat(menu.appName()).as("application name on the " + name + " page").isEqualTo(appName);
        }
        soft.assertAll();
    }
}
