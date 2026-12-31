package group08.api;

import java.util.Map;
import java.util.Optional;

/** Admin User APIs (SRS 6.6), used to prepare and check users. */
public class UserApi {
    private final ApiClient admin;

    public UserApi(ApiClient admin) {
        this.admin = admin;
    }

    public Optional<Map<String, Object>> find(String username) {
        return admin.getOk("/api/admin/users?size=100&search=" + username)
                .<Map<String, Object>>getList("data.content").stream()
                .filter(user -> user.get("username").equals(username))
                .findFirst();
    }

    public String statusOf(String username) {
        return (String) find(username).orElseThrow().get("status");
    }

    public int count(String query) {
        return admin.getOk("/api/admin/users" + query).getInt("data.totalElements");
    }

    /** Brings a user to the wanted status (ACTIVE or INACTIVE), whatever it is now. */
    public void setStatus(String username, String status) {
        Map<String, Object> user = find(username).orElseThrow();
        if (!user.get("status").equals(status)) {
            String action = status.equals("ACTIVE") ? "activate" : "deactivate";
            admin.sendOk("PATCH", "/api/admin/users/" + user.get("id") + "/" + action, null);
        }
    }
}
