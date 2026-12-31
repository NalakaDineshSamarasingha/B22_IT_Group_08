package group08.support;

import java.util.Map;

/** A logged-in user. {@code app} is "admin" or "client": the two apps have separate logins. */
public record Session(String app, String token, String expiresAt, int userId, String username, String fullName) {

    /** The key and value the app keeps in the browser's local storage while the user is logged in. */
    public String storageKey() {
        return "qa." + app + ".session";
    }

    public Map<String, Object> storageValue() {
        return Map.of("token", token, "expiresAt", expiresAt, "username", username, "fullName", fullName);
    }
}
