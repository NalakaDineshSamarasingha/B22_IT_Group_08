package group08.pages.client;

import group08.data.Account;
import group08.pages.BasePage;
import group08.support.Browser;
import java.util.Map;
import org.openqa.selenium.By;

/** /client/register (SRS 7.2) */
public class RegisterPage extends BasePage {
    private static final By FULL_NAME = testId("register-full-name");
    private static final By EMAIL = testId("register-email");
    private static final By USERNAME = testId("register-username");
    private static final By PASSWORD = testId("register-password");
    private static final By CONFIRM_PASSWORD = testId("register-confirm-password");
    private static final By REGISTER_BUTTON = testId("register-submit");
    private static final Map<String, By> ERRORS = Map.of(
            "Full name", testId("register-full-name-error"),
            "Email", testId("register-email-error"),
            "Username", testId("register-username-error"),
            "Password", testId("register-password-error"),
            "Confirm password", testId("register-confirm-password-error"));

    public RegisterPage(Browser browser) {
        super(browser);
    }

    public void open() {
        browser.open("/client/register");
    }

    public void register(Account account) {
        type(FULL_NAME, account.fullName());
        type(EMAIL, account.email());
        type(USERNAME, account.username());
        typePasswords(account.password());
        clickRegister();
    }

    public void typePasswords(String password) {
        type(PASSWORD, password);
        type(CONFIRM_PASSWORD, password);
    }

    public void clickRegister() {
        click(REGISTER_BUTTON);
    }

    /** @param field Full name, Email, Username, Password or Confirm password */
    public String error(String field) {
        return text(ERRORS.get(field));
    }

    public String errorColor(String field) {
        return find(ERRORS.get(field)).getCssValue("color");
    }

    /** True if both password fields show dots instead of the text. */
    public boolean passwordsAreMasked() {
        return "password".equals(find(PASSWORD).getDomAttribute("type"))
                && "password".equals(find(CONFIRM_PASSWORD).getDomAttribute("type"));
    }
}
