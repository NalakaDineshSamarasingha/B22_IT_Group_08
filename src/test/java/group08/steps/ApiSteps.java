package group08.steps;

import static net.javacrumbs.jsonunit.assertj.JsonAssertions.assertThatJson;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import group08.api.ApiClient;
import group08.support.Actor;
import group08.support.World;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import net.javacrumbs.jsonunit.assertj.JsonAssert.ConfigurableJsonAssert;
import net.javacrumbs.jsonunit.core.Option;
import org.hamcrest.Matchers;

/**
 * API steps for all modules. In a path or a JSON text:
 * {Indoor} is the ID saved under that name, "#number" is any number, "#text" is any text,
 * and "#utc" is any UTC date such as 2026-12-31T09:30:00Z.
 */
public class ApiSteps {
    private static final String UTC_DATE = "\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z";
    private final World world;

    public ApiSteps(World world) {
        this.world = world;
    }

    // ---- requests ----

    @When("{actor} sends {word} {string}")
    public void send(Actor actor, String method, String path) {
        world.response = world.api(actor).send(method, world.fill(path), null);
    }

    @When("{actor} sends {word} {string} with:")
    public void sendWithBody(Actor actor, String method, String path, String json) {
        world.response = world.api(actor).send(method, world.fill(path), world.fill(json));
    }

    @When("someone sends GET {string} with the token {string}")
    public void sendWithToken(String path, String token) {
        world.response = new ApiClient(world.fill(token)).get(world.fill(path));
    }

    // ---- responses ----

    @Then("the response status is {int}")
    public void checkStatus(int status) {
        assertThat(world.response.statusCode()).as("status of " + world.response.asString()).isEqualTo(status);
    }

    /** All fields must match. A field that is not expected, such as a password, fails the check. */
    @Then("the response body is:")
    public void checkBody(String json) {
        response().isEqualTo(expected(json));
    }

    /** The listed fields must match. Other fields are allowed. */
    @Then("the response body contains:")
    public void checkPartOfBody(String json) {
        response().when(Option.IGNORING_EXTRA_FIELDS).isEqualTo(expected(json));
    }

    @Then("the request is rejected with status {int} and message {string}")
    public void checkRejected(int status, String message) {
        checkRejectedMatching(status, Pattern.quote(message));
    }

    @Then("the request is rejected with status {int} and a message matching {string}")
    public void checkRejectedMatching(int status, String regex) {
        checkStatus(status);
        assertThat(world.response.jsonPath().getBoolean("success")).isFalse();
        assertThat(world.response.jsonPath().getString("message")).matches(regex);
        assertThat(world.response.jsonPath().<Object>get("data")).isNull();
    }

    /** An error about one field (SRS 4.5): message "Validation failed", and the text in errors.{field}. */
    @Then("the request is rejected with status {int} and the {string} error {string}")
    public void checkFieldRejected(int status, String field, String text) {
        checkStatus(status);
        response().isEqualTo(Map.of("success", false, "message", "Validation failed", "errors", Map.of(field, text)));
    }

    /** A list response with all paging fields (SRS 4.6). Every row must have the given fields. */
    @Then("the response is a list with message {string} and the fields {list}")
    public void checkList(String message, List<String> fields) throws Exception {
        checkStatus(200);
        JsonNode body = new ObjectMapper().readTree(world.response.asString());
        assertThat(body.path("success").asBoolean()).isTrue();
        assertThat(body.path("message").asText()).isEqualTo(message);
        assertThat(body.path("data").fieldNames()).toIterable()
                .contains("content", "page", "size", "totalElements", "totalPages", "first", "last");
        assertThat(body.path("data").path("content")).isNotEmpty()
                .allSatisfy(row -> assertThat(row.fieldNames()).toIterable().containsAll(fields));
    }

    /** Compares the listed fields of all rows, in order. An empty cell means null. */
    @Then("the rows in the response are:")
    public void checkRows(DataTable table) {
        List<Map<String, String>> actual = new ArrayList<>();
        for (Map<String, Object> row : world.response.jsonPath().<Map<String, Object>>getList("data.content")) {
            Map<String, String> cells = new LinkedHashMap<>();
            table.row(0).forEach(field -> cells.put(field, row.get(field) == null ? null : row.get(field).toString()));
            actual.add(cells);
        }
        List<Map<String, String>> expected = new ArrayList<>();
        for (Map<String, String> row : table.asMaps()) {
            Map<String, String> cells = new LinkedHashMap<>();
            row.forEach((field, text) -> cells.put(field, text == null ? null : world.fill(text)));
            expected.add(cells);
        }
        assertThat(actual).isEqualTo(expected);
    }

    @Then("the response has {int} result(s)")
    public void checkTotal(int total) {
        assertThat(world.response.jsonPath().getInt("data.totalElements")).isEqualTo(total);
    }

    private ConfigurableJsonAssert response() {
        return assertThatJson(world.response.asString())
                .withTolerance(0) // 25 and 25.00 are the same number
                .withMatcher("utc", Matchers.matchesPattern(UTC_DATE));
    }

    private String expected(String json) {
        return world.fill(json)
                .replace("#number", "${json-unit.any-number}")
                .replace("#text", "${json-unit.any-string}")
                .replace("#utc", "${json-unit.matches:utc}");
    }
}
