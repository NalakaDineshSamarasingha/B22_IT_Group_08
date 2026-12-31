package group08.steps;

import static group08.support.Wait.eventually;
import static org.assertj.core.api.Assertions.assertThat;

import group08.components.ConfirmDialog;
import group08.components.PageAlert;
import group08.support.Actor;
import group08.support.World;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

/** Browser steps for all modules: login, address, page message and confirm dialog. */
public class BrowserSteps {
    private final World world;
    private final ConfirmDialog dialog;
    private final PageAlert alert;

    public BrowserSteps(World world) {
        this.world = world;
        this.dialog = new ConfirmDialog(world.browser);
        this.alert = new PageAlert(world.browser);
    }

    /** The Admin is logged in to the Admin App, everyone else to the Client App. */
    @Given("{actor} is logged in")
    public void logIn(Actor actor) {
        world.browser.logIn(world.session(actor));
    }

    @When("the address {string} is opened")
    public void open(String path) {
        world.browser.open(world.fill(path));
    }

    @Then("the address is {string}")
    public void checkAddress(String path) {
        eventually(() -> assertThat(world.browser.path()).isEqualTo(world.fill(path)));
    }

    @Then("the address starts with {string}")
    public void checkAddressStart(String path) {
        eventually(() -> assertThat(world.browser.path()).startsWith(world.fill(path)));
    }

    @Then("the page message is {string}")
    public void checkMessage(String message) {
        eventually(() -> assertThat(alert.message()).isEqualTo(message));
    }

    @Then("no page message is shown")
    public void checkNoMessage() {
        assertThat(alert.isShown()).isFalse();
    }

    @Then("a dialog asks {string}")
    public void checkDialog(String message) {
        eventually(() -> {
            assertThat(dialog.isShown()).isTrue();
            assertThat(dialog.message()).isEqualTo(message);
        });
    }

    @Then("the dialog title is {string}")
    public void checkDialogTitle(String title) {
        assertThat(dialog.title()).isEqualTo(title);
    }

    @Then("the dialog has the buttons {string} and {string}")
    public void checkDialogButtons(String cancel, String confirm) {
        assertThat(dialog.cancelText()).isEqualTo(cancel);
        assertThat(dialog.confirmText()).isEqualTo(confirm);
    }

    @When("the dialog is confirmed")
    public void confirmDialog() {
        dialog.confirm();
        eventually(() -> assertThat(dialog.isShown()).as("dialog still open").isFalse());
    }

    @When("the dialog is cancelled")
    public void cancelDialog() {
        dialog.cancel();
        eventually(() -> assertThat(dialog.isShown()).as("dialog still open").isFalse());
    }
}
