package group08.support;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** Dates as the pages must show them: in Sri Lanka time (SRS 2.5). The API sends UTC. */
public final class Dates {
    private static final ZoneId SRI_LANKA = ZoneId.of("Asia/Colombo");

    private Dates() {
    }

    /** "13 Dec 2026" */
    public static String date(String utc) {
        return format(utc, "dd MMM yyyy");
    }

    /** "13 Dec 2026, 17:34" */
    public static String dateTime(String utc) {
        return format(utc, "dd MMM yyyy, HH:mm");
    }

    private static String format(String utc, String pattern) {
        return DateTimeFormatter.ofPattern(pattern, Locale.UK).withZone(SRI_LANKA).format(Instant.parse(utc));
    }
}
