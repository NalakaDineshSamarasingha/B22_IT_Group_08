package group08.api;

import static io.restassured.RestAssured.given;

import group08.config.Config;
import io.restassured.http.ContentType;
import io.restassured.path.json.JsonPath;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;

/** Sends JSON requests with Rest Assured, with a bearer token when one is given. */
public class ApiClient {
    private final String token;

    /** @param token the login token, or null for a Guest */
    public ApiClient(String token) {
        this.token = token;
    }

    /** @param body a Map, or text that is already JSON, or null for no body */
    public Response send(String method, String path, Object body) {
        RequestSpecification request = given().baseUri(Config.BASE_URL);
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            request.contentType(ContentType.JSON).body(body);
        }
        return request.request(method, path);
    }

    public Response get(String path) {
        return send("GET", path, null);
    }

    /** For test setup: stops the scenario if the request is not successful. */
    public JsonPath sendOk(String method, String path, Object body) {
        Response response = send(method, path, body);
        if (response.statusCode() >= 300) {
            throw new IllegalStateException("Setup failed: %s %s -> %d %s"
                    .formatted(method, path, response.statusCode(), response.asString()));
        }
        return response.jsonPath();
    }

    public JsonPath getOk(String path) {
        return sendOk("GET", path, null);
    }
}
