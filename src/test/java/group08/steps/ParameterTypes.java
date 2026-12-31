package group08.steps;

import group08.support.Actor;
import io.cucumber.java.ParameterType;
import java.util.List;

/** Words that the steps of all modules can use. */
public class ParameterTypes {

    /** the Admin, the Client, the Guest, Jane or Newbie */
    @ParameterType(Actor.PATTERN)
    public Actor actor(String text) {
        return Actor.of(text);
    }

    /** "Indoor, Outdoor" becomes a list of two names; "" becomes an empty list. */
    @ParameterType("\"([^\"]*)\"")
    public List<String> list(String text) {
        return text.isEmpty() ? List.of() : List.of(text.split(", "));
    }
}
