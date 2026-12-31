package group08.support;

import io.cucumber.java.After;
import io.cucumber.java.AfterAll;
import io.cucumber.java.Before;
import io.cucumber.java.Scenario;

/** Runs before and after every scenario. */
public class Hooks {
    private final World world;

    public Hooks(World world) {
        this.world = world;
    }

    /** Every scenario starts without sales, plants and categories, so no scenario depends on another one. */
    @Before
    public void deleteOldData() {
        world.data().reset();
    }

    @After
    public void cleanUp(Scenario scenario) {
        if (scenario.getSourceTagNames().contains("@UI") && world.browser.isStarted()) {
            if (scenario.isFailed()) {
                scenario.attach(world.browser.screenshot(), "image/png", "Screenshot");
            }
            world.browser.clear();
        }
        world.closeExtraBrowsers();
    }

    @AfterAll
    public static void closeBrowser() {
        Browser.MAIN.quit();
    }
}
