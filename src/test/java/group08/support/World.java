package group08.support;

import group08.api.ApiClient;
import group08.api.AuthApi;
import group08.api.UserApi;
import group08.config.Config;
import group08.data.Account;
import group08.data.TestData;
import group08.pages.client.RegisterPage;
import io.restassured.response.Response;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Everything the steps of ONE scenario share. Cucumber creates a new World for each scenario. */
public class World {
    private static final Pattern PLACEHOLDER = Pattern.compile("\\{([A-Za-z][\\w ]*)}");
    private static Session adminSession; // one login is enough for the whole run
    private static Session clientSession;

    public final Browser browser = Browser.MAIN;
    /** The last API response. */
    public Response response;

    private final Map<Actor, Session> sessions = new EnumMap<>(Actor.class);
    private final Map<String, Object> values = new HashMap<>();
    private final List<Browser> extraBrowsers = new ArrayList<>();

    // ---- users ----

    public Session session(Actor actor) {
        return switch (actor) {
            case ADMIN -> adminSession == null
                    ? adminSession = new AuthApi().adminSession(Config.ADMIN_USERNAME, Config.ADMIN_PASSWORD) : adminSession;
            case CLIENT -> clientSession == null
                    ? clientSession = new AuthApi().clientSession(Config.CLIENT_USERNAME, Config.CLIENT_PASSWORD) : clientSession;
            case JANE -> sessions.computeIfAbsent(actor, key -> registeredClient(Account.JANE));
            case NEWBIE -> sessions.computeIfAbsent(actor, key -> registeredClient(Account.NEWBIE));
            case GUEST -> throw new IllegalArgumentException("A Guest is not logged in");
        };
    }

    public ApiClient api(Actor actor) {
        return new ApiClient(actor == Actor.GUEST ? null : session(actor).token());
    }

    public TestData data() {
        return new TestData(api(Actor.ADMIN));
    }

    public UserApi users() {
        return new UserApi(api(Actor.ADMIN));
    }

    /**
     * Makes sure the Client is registered and active, then logs in. Registers through the Register page:
     * accounts created with the registration API cannot log in (BUG_M6_001).
     */
    private Session registeredClient(Account account) {
        if (users().find(account.username()).isEmpty()) {
            Browser guest = extraBrowser();
            RegisterPage page = new RegisterPage(guest);
            page.open();
            page.register(account);
            Wait.eventually(() -> {
                if (!guest.path().startsWith("/client/login")) {
                    throw new AssertionError("Registration of " + account.username() + " failed");
                }
            });
        }
        users().setStatus(account.username(), "ACTIVE");
        return new AuthApi().clientSession(account.username(), account.password());
    }

    // ---- browsers ----

    /** A second, separate browser. Closed after the scenario. */
    public Browser extraBrowser() {
        Browser extra = new Browser();
        extraBrowsers.add(extra);
        return extra;
    }

    public void closeExtraBrowsers() {
        extraBrowsers.forEach(Browser::quit);
    }

    // ---- saved values, such as the ID of a category ----

    public void save(String name, Object value) {
        values.put(name, value);
    }

    public int id(String name) {
        return (int) values.get(name);
    }

    /**
     * Replaces {Name} with its saved value: "/api/admin/categories/{Indoor}" becomes "/api/admin/categories/12".
     * {Admin} and {Client} are always known: the IDs of the two default accounts.
     */
    public String fill(String text) {
        return PLACEHOLDER.matcher(text)
                .replaceAll(match -> Matcher.quoteReplacement(String.valueOf(value(match.group(1)))));
    }

    private Object value(String name) {
        if (values.containsKey(name)) {
            return values.get(name);
        }
        return switch (name) {
            case "Admin" -> session(Actor.ADMIN).userId();
            case "Client" -> session(Actor.CLIENT).userId();
            default -> throw new IllegalArgumentException("Nothing is saved as {" + name + "}");
        };
    }
}
