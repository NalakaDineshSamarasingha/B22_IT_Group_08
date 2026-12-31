package group08.api;

import group08.support.Session;
import io.restassured.path.json.JsonPath;
import io.restassured.response.Response;
import java.util.Map;

/** Login of the Admin App and the Client App. */
public class AuthApi {
    private final ApiClient guest = new ApiClient(null);

    public Response clientLogin(String username, String password) {
        return guest.send("POST", "/api/client/public/auth/login", Map.of("username", username, "password", password));
    }

    public Session adminSession(String username, String password) {
        return session("admin", guest.send("POST", "/api/admin/auth/login",
                Map.of("username", username, "password", password)));
    }

    public Session clientSession(String username, String password) {
        return session("client", clientLogin(username, password));
    }

    private Session session(String app, Response response) {
        JsonPath json = response.jsonPath();
        if (response.statusCode() != 200) {
            throw new IllegalStateException("Login to the " + app + " app failed: " + json.getString("message"));
        }
        return new Session(app, json.getString("data.token"), json.getString("data.expiresAt"),
                json.getInt("data.user.id"), json.getString("data.user.username"), json.getString("data.user.fullName"));
    }
}
