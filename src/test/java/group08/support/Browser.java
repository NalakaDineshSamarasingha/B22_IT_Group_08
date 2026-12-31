package group08.support;

import group08.config.Config;
import java.util.Map;
import org.openqa.selenium.Dimension;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

/** A Chrome window controlled by Selenium. It starts only when a scenario needs it, so API scenarios open no browser. */
public class Browser {
    /** Reused by all scenarios, because starting Chrome is slow. Hooks clears the login after each scenario. */
    public static final Browser MAIN = new Browser();

    private WebDriver driver;

    public WebDriver driver() {
        if (driver == null) {
            ChromeOptions options = new ChromeOptions();
            if (Config.HEADLESS) {
                options.addArguments("--headless=new");
            }
            options.addArguments("--force-prefers-reduced-motion"); // no dialog animations
            options.setExperimentalOption("prefs", Map.of( // no "save password" or "change your password" pop-ups
                    "credentials_enable_service", false,
                    "profile.password_manager_enabled", false,
                    "profile.password_manager_leak_detection", false));
            driver = new ChromeDriver(options);
            driver.manage().window().setSize(new Dimension(1366, 900));
        }
        return driver;
    }

    public boolean isStarted() {
        return driver != null;
    }

    public void open(String path) {
        driver().get(Config.BASE_URL + path);
    }

    /** The current address without http://localhost:8080. */
    public String path() {
        return driver().getCurrentUrl().substring(Config.BASE_URL.length());
    }

    /** Logs in without the Login page, by saving the session like the app does. */
    public void logIn(Session session) {
        openEmptyPage();
        script("localStorage.setItem(arguments[0], JSON.stringify(arguments[1]))", session.storageKey(), session.storageValue());
    }

    /** Logs everyone out. */
    public void clear() {
        openEmptyPage();
        script("localStorage.clear(); sessionStorage.clear();");
    }

    public byte[] screenshot() {
        return ((TakesScreenshot) driver()).getScreenshotAs(OutputType.BYTES);
    }

    public Object script(String script, Object... arguments) {
        return ((JavascriptExecutor) driver()).executeScript(script, arguments);
    }

    public void quit() {
        if (driver != null) {
            driver.quit();
            driver = null;
        }
    }

    /** Storage belongs to a website, so a page of the app must be open first. This one has no scripts. */
    private void openEmptyPage() {
        open("/api/health");
    }
}
