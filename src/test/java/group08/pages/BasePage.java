package group08.pages;

import group08.support.Browser;
import group08.support.Wait;
import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.NoSuchElementException;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Parent of all page objects. A page object knows the locators and actions of one page, but does no checks.
 * Actions wait for the element. Methods that read something do not wait: the steps repeat them with Wait.eventually.
 */
public abstract class BasePage {
    protected final Browser browser;

    protected BasePage(Browser browser) {
        this.browser = browser;
    }

    /** Most elements of the app have a data-testid attribute made for tests. */
    protected static By testId(String id) {
        return By.cssSelector("[data-testid='" + id + "']");
    }

    // ---- actions ----

    protected void click(By locator) {
        new WebDriverWait(browser.driver(), Wait.TIMEOUT).until(ExpectedConditions.elementToBeClickable(locator)).click();
    }

    protected void type(By locator, String text) {
        WebElement input = waitFor(locator);
        input.clear();
        input.sendKeys(text);
    }

    /** Selects the option with this text, as soon as it has been loaded. */
    protected void select(By locator, String option) {
        waitFor(locator);
        Wait.eventually(() -> new Select(find(locator)).selectByVisibleText(option));
    }

    /** Clicks an element inside the table row (or card) whose name cell has exactly this text. */
    protected void clickInRow(By rows, By nameCell, String name, By target) {
        Wait.eventually(() -> row(rows, nameCell, name).findElement(target).click());
    }

    protected WebElement waitFor(By locator) {
        return new WebDriverWait(browser.driver(), Wait.TIMEOUT).until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    // ---- reading ----

    protected WebElement find(By locator) {
        return browser.driver().findElement(locator);
    }

    protected List<WebElement> findAll(By locator) {
        return browser.driver().findElements(locator);
    }

    protected WebElement row(By rows, By nameCell, String name) {
        return findAll(rows).stream()
                .filter(row -> textOf(row.findElement(nameCell)).equals(name))
                .findFirst()
                .orElseThrow(() -> new NoSuchElementException("No row with the name " + name));
    }

    protected String text(By locator) {
        return textOf(find(locator));
    }

    protected List<String> texts(By locator) {
        return findAll(locator).stream().map(BasePage::textOf).toList();
    }

    /** The options of a dropdown. */
    protected List<String> options(By select) {
        return find(select).findElements(By.tagName("option")).stream().map(BasePage::textOf).toList();
    }

    protected String value(By input) {
        return find(input).getDomProperty("value");
    }

    /** False if the element is hidden or does not exist. */
    protected boolean isShown(By locator) {
        return findAll(locator).stream().anyMatch(WebElement::isDisplayed);
    }

    protected static String textOf(WebElement element) {
        return element.getDomProperty("textContent").replaceAll("\\s+", " ").trim();
    }

    protected static String classOf(WebElement element) {
        return element.getDomProperty("className");
    }
}
