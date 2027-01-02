package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.data.Account;
import group08.pages.client.ClientLoginPage;
import group08.pages.client.RegisterPage;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.Map;

/** Module M6 - Registration (225097L). */
public class RegistrationSteps {
    private static final String RED = "rgba(220, 53, 69, 1)";
    private final World world;
    private final RegisterPage registerPage;

    public RegistrationSteps(World world) {
        this.world = world;
        this.registerPage = new RegisterPage(world.browser);
    }

    // ---- API ----

    /** Users cannot be deleted, so every registration needs a new name. Saved as {new username} and {new email}. */
    @Given("a username and an email that are not registered yet")
    public void newAccount() {
        Account account = Account.unused("john");
        world.save("new username", account.username());
        world.save("new email", account.email());
    }

    @Then("the new user has the role {string}")
    public void checkRole(String role) {
        assertThat(world.users().find(world.fill("{new username}")).orElseThrow()).containsEntry("role", role);
    }

    // ---- UI ----

    @When("the Guest opens the Register page")
    public void open() {
        registerPage.open();
    }

    @When("the Guest registers with valid details")
    public void register() {
        registerPage.register(Account.unused("john"));
    }

    @When("the Guest registers with the full name {string}")
    public void registerWithFullName(String fullName) {
        registerPage.register(Account.unused("john").withFullName(fullName));
    }

    @When("the Guest registers with the username {string}")
    public void registerWithUsername(String username) {
        registerPage.register(Account.unused("john").withUsername(username));
    }

    @When("the Guest registers with an email of {int} characters")
    public void registerWithLongEmail(int length) {
        String domain = "@mail.com";
        registerPage.register(Account.unused("john").withEmail("a".repeat(length - domain.length()) + domain));
    }

    @When("the Guest submits the empty Register form")
    public void submitEmpty() {
        registerPage.clickRegister();
    }

    @When("the Guest types the password {string} twice")
    public void typePasswords(String password) {
        registerPage.typePasswords(password);
    }

    @Then("both passwords are masked")
    public void checkMasked() {
        assertThat(registerPage.passwordsAreMasked()).isTrue();
    }

    @Then("the Register form shows the {string} error {string}")
    public void checkError(String field, String error) {
        eventually(() -> assertThat(registerPage.error(field)).isEqualTo(error));
    }

    @Then("the Register form shows these errors in red:")
    public void checkErrors(DataTable table) {
        for (Map.Entry<String, String> row : table.asMap().entrySet()) {
            checkError(row.getKey(), row.getValue());
            assertThat(registerPage.errorColor(row.getKey())).as("color of the error").isEqualTo(RED);
        }
    }

    @Then("the login page shows the message {string}")
    public void checkLoginMessage(String message) {
        eventually(() -> assertThat(new ClientLoginPage(world.browser).alert()).isEqualTo(message));
    }
}
