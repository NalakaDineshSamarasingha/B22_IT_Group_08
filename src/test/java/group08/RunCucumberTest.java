package group08;

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;

/** Runs the feature files. The report is written to target/cucumber-report.html. */
@CucumberOptions(
        features = "src/test/resources/features",
        glue = "group08",
        plugin = {"pretty", "summary", "html:target/cucumber-report.html"})
public class RunCucumberTest extends AbstractTestNGCucumberTests {
}
