package group08.support;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Changes login tokens (JWT) to test that the app rejects them. A token is: header.payload.signature */
public final class Tokens {
    private static final ObjectMapper JSON = new ObjectMapper();

    private Tokens() {
    }

    /** Changes the payload but keeps the old signature, like an attacker would. */
    public static String withRole(String token, String role) throws Exception {
        String[] parts = token.split("\\.");
        return parts[0] + "." + encode(changed(parts[1], Map.of("role", role))) + "." + parts[2];
    }

    /** The same token, correctly signed, but it expired 1 hour ago. */
    public static String expired(String token, String secret) throws Exception {
        String[] parts = token.split("\\.");
        long now = Instant.now().getEpochSecond();
        String content = parts[0] + "." + encode(changed(parts[1], Map.of("iat", now - 9 * 3600, "exp", now - 3600)));
        return content + "." + sign(parts[0], content, secret);
    }

    /** True if the app signs its tokens with this secret. */
    public static boolean isSignedWith(String token, String secret) throws Exception {
        String[] parts = token.split("\\.");
        return sign(parts[0], parts[0] + "." + parts[1], secret).equals(parts[2]);
    }

    private static Map<String, Object> changed(String part, Map<String, Object> changes) throws Exception {
        Map<String, Object> values = decode(part);
        values.putAll(changes);
        return values;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> decode(String part) throws Exception {
        return JSON.readValue(Base64.getUrlDecoder().decode(part), Map.class);
    }

    private static String encode(Map<String, Object> values) throws Exception {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(JSON.writeValueAsBytes(values));
    }

    private static String sign(String header, String content, String secret) throws Exception {
        String algorithm = "HmacSHA" + decode(header).get("alg").toString().substring(2); // HS256 -> HmacSHA256
        Mac mac = Mac.getInstance(algorithm);
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), algorithm));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(content.getBytes(StandardCharsets.UTF_8)));
    }
}
