package group08.pages.client;

import group08.pages.BasePage;
import group08.support.Browser;
import org.openqa.selenium.By;

/** /client/plants/{id} (SRS 7.4) */
public class PlantDetailsPage extends BasePage {
    private static final By PLANT_NAME = testId("plant-name");

    public PlantDetailsPage(Browser browser) {
        super(browser);
    }

    public String plantName() {
        return text(PLANT_NAME);
    }
}
