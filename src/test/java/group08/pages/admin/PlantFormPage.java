package group08.pages.admin;

import group08.pages.BasePage;
import group08.support.Browser;
import java.util.List;
import java.util.Map;
import org.openqa.selenium.By;

/** /admin/plants/add and /admin/plants/edit/{id} (SRS 6.4.2) */
public class PlantFormPage extends BasePage {
    private static final By CATEGORY = testId("plant-category");
    private static final By CATEGORY_GROUPS = By.cssSelector("[data-testid='plant-category'] optgroup");
    private static final By GROUPED_OPTIONS = By.cssSelector("[data-testid='plant-category'] optgroup option");
    private static final By SAVE = testId("plant-save");

    public PlantFormPage(Browser browser) {
        super(browser);
    }

    public void openAdd() {
        browser.open("/admin/plants/add");
    }

    public void openEdit(int id) {
        browser.open("/admin/plants/edit/" + id);
    }

    /** @param values the fields to fill in: name, category, price and quantity. Other fields are not changed. */
    public void fill(Map<String, String> values) {
        values.forEach((field, text) -> {
            if (field.equals("category")) {
                select(CATEGORY, text);
            } else {
                type(testId("plant-" + field), text);
            }
        });
    }

    public void clickSave() {
        click(SAVE);
    }

    public String name() {
        return value(testId("plant-name"));
    }

    /** @param field name, category, price or quantity */
    public String error(String field) {
        return text(testId("plant-" + field + "-error"));
    }

    public List<String> categoryOptions() {
        return options(CATEGORY);
    }

    /** The main categories in the dropdown. They are only group labels, so they cannot be selected. */
    public List<String> categoryGroups() {
        return findAll(CATEGORY_GROUPS).stream().map(group -> group.getDomAttribute("label")).toList();
    }

    public List<String> groupedOptions() {
        return texts(GROUPED_OPTIONS);
    }
}
