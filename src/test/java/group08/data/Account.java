package group08.data;

import java.util.concurrent.ThreadLocalRandom;

/** Everything the Register page asks for. */
public record Account(String fullName, String email, String username, String password) {

    /** A second Client. Registered once, then reused: users cannot be deleted in the app. */
    public static final Account JANE = new Account("Jane Doe", "jane.doe@mail.com", "jane_doe", "Jane@1234");
    /** A Client who never buys anything. */
    public static final Account NEWBIE = new Account("New Bie", "newbie@mail.com", "newbie_01", "Newbie123");

    /** An account that is not registered yet, e.g. john_mfx2k1a9. */
    public static Account unused(String prefix) {
        String username = prefix + "_" + Long.toString(System.currentTimeMillis(), 36)
                + Integer.toString(ThreadLocalRandom.current().nextInt(36), 36);
        return new Account("John Silva", username + "@mail.com", username, "Secret123");
    }

    public Account withFullName(String value) {
        return new Account(value, email, username, password);
    }

    public Account withEmail(String value) {
        return new Account(fullName, value, username, password);
    }

    public Account withUsername(String value) {
        return new Account(fullName, email, value, password);
    }
}
