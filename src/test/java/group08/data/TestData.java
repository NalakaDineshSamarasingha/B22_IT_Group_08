package group08.data;

import group08.api.ApiClient;
import group08.config.Config;
import java.math.BigDecimal;
import java.net.URI;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Creates and deletes test data through the Admin API. */
public class TestData {
    private final ApiClient admin;

    public TestData(ApiClient admin) {
        this.admin = admin;
    }

    /** Deletes ALL sales, plants and categories. Only allowed on a local test server. */
    public void reset() {
        String host = URI.create(Config.BASE_URL).getHost();
        if (!List.of("localhost", "127.0.0.1").contains(host)) {
            throw new IllegalStateException("Refusing to delete data on \"" + host + "\": tests may only reset a local server.");
        }
        deleteAll("/api/admin/sales");
        deleteAll("/api/admin/plants");
        deleteAll("/api/admin/categories");
    }

    public int category(String name, Integer parentId) {
        Map<String, Object> body = new HashMap<>(); // Map.of does not allow null
        body.put("name", name);
        body.put("parentId", parentId);
        return admin.sendOk("POST", "/api/admin/categories", body).getInt("data.id");
    }

    public int plant(String name, int categoryId, BigDecimal price, int quantity) {
        return admin.sendOk("POST", "/api/admin/plants",
                Map.of("name", name, "categoryId", categoryId, "price", price, "quantity", quantity)).getInt("data.id");
    }

    public int stockOf(int plantId) {
        return admin.getOk("/api/admin/plants/" + plantId).getInt("data.quantity");
    }

    /** Changes only the given fields of a plant, e.g. Map.of("quantity", 7). */
    public void updatePlant(int plantId, Map<String, Object> changes) {
        Map<String, Object> plant = admin.getOk("/api/admin/plants/" + plantId).getMap("data");
        Map<String, Object> body = new HashMap<>();
        for (String field : List.of("name", "categoryId", "price", "quantity")) {
            body.put(field, changes.getOrDefault(field, plant.get(field)));
        }
        admin.sendOk("PUT", "/api/admin/plants/" + plantId, body);
    }

    private void deleteAll(String path) {
        List<Map<String, Object>> rows = new ArrayList<>();
        List<Map<String, Object>> page;
        int number = 1;
        do {
            page = admin.getOk(path + "?size=100&page=" + number++).getList("data.content");
            rows.addAll(page);
        } while (page.size() == 100);
        rows.sort(Comparator.comparing(row -> row.get("parentId") == null)); // sub-categories before main categories
        rows.forEach(row -> admin.sendOk("DELETE", path + "/" + row.get("id"), null));
    }
}
