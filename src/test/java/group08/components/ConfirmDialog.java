package group08.components;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** The dialog shown before every delete and deactivate. */
public class ConfirmDialog extends BasePage {
    private static final By DIALOG = testId("confirm-dialog");
    private static final By TITLE = By.cssSelector("[data-testid='confirm-dialog'] .modal-title");
    private static final By MESSAGE = testId("confirm-message");
    private static final By CONFIRM = testId("confirm-ok");
    private static final By CANCEL = testId("confirm-cancel");

    public ConfirmDialog(Browser browser) {
        super(browser);
    }

    public void confirm() {
        click(CONFIRM);
    }

    public void cancel() {
        click(CANCEL);
    }

    public boolean isShown() {
        return isShown(DIALOG);
    }

    public String title() {
        return text(TITLE);
    }

    public String message() {
        return text(MESSAGE);
    }

    public String confirmText() {
        return text(CONFIRM);
    }

    public String cancelText() {
        return text(CANCEL);
    }
}
