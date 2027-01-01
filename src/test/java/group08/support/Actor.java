package group08.support;

import java.util.Arrays;

/** Who does something in a scenario. */
public enum Actor {
    ADMIN("the Admin"),
    /** The default Client account, "user". */
    CLIENT("the Client"),
    /** Not logged in. */
    GUEST("the Guest"),
    /** The second Client, "jane_doe". */
    JANE("Jane"),
    /** A Client without purchases, "newbie_01". */
    NEWBIE("Newbie");

    public static final String PATTERN = "the Admin|the Client|the Guest|Jane|Newbie";
    private final String text;

    Actor(String text) {
        this.text = text;
    }

    public static Actor of(String text) {
        return Arrays.stream(values()).filter(actor -> actor.text.equals(text)).findFirst().orElseThrow();
    }
}
