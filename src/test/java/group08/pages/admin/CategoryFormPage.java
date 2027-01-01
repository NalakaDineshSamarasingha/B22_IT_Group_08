package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import org.openqa.selenium.By;

/** /admin/categories/add and /admin/categories/edit/{id} (SRS 6.3.2) */
public class CategoryFormPage extends BasePage {
    private static final By FORM = testId("category-form");
    private static final By NAME = testId("category-name");
    private static final By NAME_ERROR = testId("category-name-error");
    private static final By PARENT = testId("category-parent");
    private static final By SAVE = testId("category-save");
    private static final By CANCEL = testId("category-cancel");
    private static final By NOT_FOUND = testId("category-not-found");
    private static final By BACK = testId("back-to-categories");

    public CategoryFormPage(Browser browser) {
        super(browser);
    }

    public void openAdd() {
        browser.open("/admin/categories/add");
    }

    public void openEdit(int id) {
        browser.open("/admin/categories/edit/" + id);
    }

    public void typeName(String name) {
        type(NAME, name);
    }

    public void selectParent(String parent) {
        select(PARENT, parent);
    }

    public void clickSave() {
        click(SAVE);
    }

    public void clickCancel() {
        click(CANCEL);
    }

    public void clickBack() {
        click(BACK);
    }

    public boolean isShown() {
        return isShown(FORM);
    }

    public String name() {
        return value(NAME);
    }

    public boolean isNameErrorShown() {
        return isShown(NAME_ERROR);
    }

    public String nameError() {
        return text(NAME_ERROR);
    }

    public List<String> parentOptions() {
        return options(PARENT);
    }

    public String notFoundMessage() {
        return text(NOT_FOUND);
    }
}
