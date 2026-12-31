package group08.config;

/**
 * Settings. The defaults match the Deployment Guide. Change one with an environment variable (ADMIN_PASSWORD)
 * or on the command line ("-DADMIN_PASSWORD=...").
 */
public final class Config {
    public static final String BASE_URL = get("BASE_URL", "http://localhost:8080");
    public static final String ADMIN_USERNAME = get("ADMIN_USERNAME", "admin");
    public static final String ADMIN_PASSWORD = get("ADMIN_PASSWORD", "Admin@123");
    public static final String CLIENT_USERNAME = get("CLIENT_USERNAME", "user");
    public static final String CLIENT_PASSWORD = get("CLIENT_PASSWORD", "User@123");
    /** true hides the browser: mvn test "-Dheadless=true" */
    public static final boolean HEADLESS = Boolean.parseBoolean(get("headless", "false"));
    /** Only needed for TC_ACC_API_005 (expired token): app.jwt.secret in application.yml. */
    public static final String JWT_SECRET = get("JWT_SECRET", null);

    private Config() {
    }

    private static String get(String name, String defaultValue) {
        String value = System.getProperty(name, System.getenv(name));
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
