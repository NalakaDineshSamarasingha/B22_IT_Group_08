package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.components.AdminMenu;
import group08.components.ClientHeader;
import group08.config.Config;
import group08.pages.admin.AdminLoginPage;
import group08.pages.client.BuyPlantPage;
import group08.pages.client.CatalogPage;
import group08.pages.client.ClientLoginPage;
import group08.pages.client.PlantDetailsPage;
import group08.support.Actor;
import group08.support.Tokens;
import group08.support.World;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;
import org.testng.SkipException;

/** Module M1 - Access Control and Authorization (225058U): token steps and UI steps. */
public class AccessSteps {
    private final World world;
    private final AdminMenu adminMenu;
    private final ClientHeader clientHeader;
    private final BuyPlantPage buyPage;

    public AccessSteps(World world) {
        this.world = world;
        this.adminMenu = new AdminMenu(world.browser);
        this.clientHeader = new ClientHeader(world.browser);
        this.buyPage = new BuyPlantPage(world.browser);
    }

    // ---- tokens ----

    @Given("the Client's token, edited to the role {string}, is saved as {string}")
    public void editToken(String role, String name) throws Exception {
        world.save(name, Tokens.withRole(world.session(Actor.CLIENT).token(), role));
    }

    /** An expired token must be signed with the app's own secret, so this needs JWT_SECRET (see README). */
    @Given("the Client's token, already expired, is saved as {string}")
    public void expireToken(String name) throws Exception {
        if (Config.JWT_SECRET == null) {
            throw new SkipException("Set JWT_SECRET to the app.jwt.secret value in application.yml");
        }
        String token = world.session(Actor.CLIENT).token();
        assertThat(Tokens.isSignedWith(token, Config.JWT_SECRET)).as("JWT_SECRET is the one in application.yml").isTrue();
        world.save(name, Tokens.expired(token, Config.JWT_SECRET));
    }

    // ---- Admin App ----

    @Then("the Admin login page is shown without the Admin menu")
    public void checkAdminLogin() {
        eventually(() -> assertThat(new AdminLoginPage(world.browser).isShown()).as("login button is visible").isTrue());
        assertThat(adminMenu.isShown()).as("Admin menu is visible").isFalse();
    }

    @Then("the Admin can open these pages from the menu: {list}")
    public void checkMenu(List<String> names) {
        for (String name : names) {
            adminMenu.open(name);
            eventually(() -> {
                assertThat(world.browser.path()).isEqualTo("/admin/" + name.toLowerCase());
                assertThat(adminMenu.title()).isEqualTo(name);
                assertThat(adminMenu.activeItem()).isEqualTo(name);
            });
        }
    }

    // ---- Client App ----

    @When("the Guest logs in as the Client on the login page")
    public void logInOnPage() {
        new ClientLoginPage(world.browser).logIn(Config.CLIENT_USERNAME, Config.CLIENT_PASSWORD);
    }

    @When("the Guest clicks the plant {string} in the catalog")
    public void openPlant(String name) {
        new CatalogPage(world.browser).openPlant(name);
    }

    @Then("the details of the plant {string} are shown")
    public void checkDetails(String name) {
        eventually(() -> assertThat(new PlantDetailsPage(world.browser).plantName()).isEqualTo(name));
    }

    @Then("the Client App shows the page {string}")
    public void checkTitle(String title) {
        eventually(() -> assertThat(clientHeader.title()).isEqualTo(title));
    }

    @Then("the Client App shows the username {string}")
    public void checkUsername(String username) {
        eventually(() -> assertThat(clientHeader.username()).isEqualTo(username));
    }

    @Then("the Buy Plant form is not shown")
    public void checkNoBuyForm() {
        assertThat(buyPage.isShown()).isFalse();
    }

    @Then("the Buy Plant form for {string} is shown")
    public void checkBuyForm(String plant) {
        eventually(() -> assertThat(buyPage.plantName()).isEqualTo(plant));
    }

    @Then("it can be bought for {string}, with {string} in stock")
    public void checkOffer(String price, String stock) {
        assertThat(buyPage.unitPrice()).isEqualTo(price);
        assertThat(buyPage.availableStock()).isEqualTo(stock);
        assertThat(buyPage.canConfirm()).as("Confirm button is enabled").isTrue();
    }
}
