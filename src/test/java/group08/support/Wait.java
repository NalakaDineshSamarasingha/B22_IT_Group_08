package group08.support;

import static org.awaitility.Awaitility.await;

import java.time.Duration;
import org.awaitility.core.ConditionTimeoutException;
import org.awaitility.core.ThrowingRunnable;
import org.openqa.selenium.WebDriverException;

/** The pages load their data in the background, so UI checks are repeated until they pass (at most 5 seconds). */
public final class Wait {
    public static final Duration TIMEOUT = Duration.ofSeconds(5);

    private Wait() {
    }

    public static void eventually(ThrowingRunnable check) {
        try {
            await().pollInSameThread().pollDelay(Duration.ZERO).pollInterval(Duration.ofMillis(100)).atMost(TIMEOUT)
                    .ignoreExceptionsInstanceOf(WebDriverException.class) // the element is not there yet
                    .untilAsserted(check);
        } catch (ConditionTimeoutException timeout) {
            if (timeout.getCause() instanceof AssertionError failedCheck) {
                throw failedCheck; // easier to read in the report
            }
            throw timeout;
        }
    }
}
