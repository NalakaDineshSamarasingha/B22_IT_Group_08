@M6 @UI
Feature: M6 Registration and Plant Catalog UI (225097L)
  The Register page (SRS 7.2) and the plant catalog (SRS 7.1, 7.3). A "visitor" is a Guest or a Client.
  "The standard catalog" is Boston Fern (stock 10), Areca Palm (stock 3) and Aloe Vera (out of stock).

  Scenario: TC_CLT_UI_001 register a Client
    When the Guest opens the Register page
    And the Guest registers with valid details
    Then the address is "/client/login"
    And the login page shows the message "Registration successful. Please log in."
    When the visitor opens the catalog
    Then the header shows "Login, Register", but not "My Purchases, Logout"

  Scenario: TC_CLT_UI_002 an empty form shows all required messages
    When the Guest opens the Register page
    And the Guest submits the empty Register form
    Then the Register form shows these errors in red:
      | Full name        | Full name is required        |
      | Email            | Email is required            |
      | Username         | Username is required         |
      | Password         | Password is required         |
      | Confirm password | Please confirm your password |

  Scenario: TC_CLT_UI_003 a full name below 2 characters is rejected
    When the Guest opens the Register page
    And the Guest registers with the full name "J"
    Then the Register form shows the "Full name" error "Full name must be between 2 and 50 characters"

  Scenario: TC_CLT_UI_004 passwords are masked
    When the Guest opens the Register page
    And the Guest types the password "Secret123" twice
    Then both passwords are masked

  Scenario: TC_CLT_UI_005 a taken username is rejected
    When the Guest opens the Register page
    And the Guest registers with the username "User"
    Then the Register form shows the "Username" error "Username is already taken"

  Scenario: TC_CLT_UI_006 an email above 100 characters is rejected
    When the Guest opens the Register page
    And the Guest registers with an email of 101 characters
    Then the Register form shows the "Email" error "Email must not exceed 100 characters"

  Scenario: TC_CLT_UI_007 a Client opening Register is sent to the catalog
    Given the Client is logged in
    When the address "/client/register" is opened
    Then the address is "/client/plants"

  Scenario: TC_CLT_UI_008 the header of a Guest
    When the visitor opens the catalog
    Then the header shows "Login, Register", but not "My Purchases, Logout"

  Scenario: TC_CLT_UI_009 the header of a Client
    Given the Client is logged in
    When the visitor opens the catalog
    Then the header shows the username "user"
    And the header shows "My Purchases, Logout", but not "Login, Register"

  Scenario: TC_CLT_UI_010 /client opens the catalog
    When the address "/client" is opened
    Then the address is "/client/plants"
    And the catalog title is "Plant Catalog"

  Scenario: TC_CLT_UI_011 the catalog shows 12 plants per page
    Given the standard categories
    And the plants:
      | name   | category | price | stock |
      | N Fern | Ferns    | 12.50 | 10    |
      | M Fern | Ferns    | 12.50 | 10    |
      | L Fern | Ferns    | 12.50 | 10    |
      | K Fern | Ferns    | 12.50 | 10    |
      | J Fern | Ferns    | 12.50 | 10    |
      | I Fern | Ferns    | 12.50 | 10    |
      | H Fern | Ferns    | 12.50 | 10    |
      | G Fern | Ferns    | 12.50 | 10    |
      | F Fern | Ferns    | 12.50 | 10    |
      | E Fern | Ferns    | 12.50 | 10    |
      | D Fern | Ferns    | 12.50 | 10    |
      | C Fern | Ferns    | 12.50 | 10    |
      | B Fern | Ferns    | 12.50 | 10    |
      | A Fern | Ferns    | 12.50 | 10    |
    When the visitor opens the catalog
    Then the catalog shows "A Fern, B Fern, C Fern, D Fern, E Fern, F Fern, G Fern, H Fern, I Fern, J Fern, K Fern, L Fern"
    And the catalog summary is "Showing 1–12 of 14 plants"
    And the card of "A Fern" shows "Indoor > Ferns", "12.50" and "In Stock"
    And the catalog page has 12 Buy buttons
    When the visitor goes to page 2 of the catalog
    Then the catalog shows "M Fern, N Fern"

  # Expected to FAIL until BUG_M6_002 is fixed: a plant without stock shows "In Stock" and can be bought.
  @known-bug @BUG_M6_002
  Scenario: TC_CLT_UI_012 stock badges and Buy buttons
    Given the standard catalog
    When the visitor opens the catalog
    Then the stock badges and Buy buttons are:
      | plant       | badge        | color  | Buy button |
      | Areca Palm  | Only 3 left  | orange | enabled    |
      | Boston Fern | In Stock     | green  | enabled    |
      | Aloe Vera   | Out of Stock | red    | disabled   |

  Scenario: TC_CLT_UI_013 search without a match
    Given the standard catalog
    When the visitor opens the catalog
    And the visitor searches the catalog for "orchid"
    Then the catalog is empty with the message "No plants found"

  Scenario: TC_CLT_UI_014 filter by all plants of a main category
    Given the standard catalog
    When the visitor opens the catalog
    Then the catalog category filter has the options "All categories, All Indoor, Ferns, Palms, All Outdoor, Cactus"
    When the visitor filters the catalog by "All Indoor"
    Then the catalog shows "Areca Palm, Boston Fern"

  Scenario: TC_CLT_UI_015 sort by price, high to low
    Given the standard catalog
    And the Client is logged in
    When the visitor opens the catalog
    And the visitor sorts the catalog by "Price (high to low)"
    Then the catalog shows "Areca Palm, Boston Fern, Aloe Vera"
    And the catalog shows the prices "40.00, 25.00, 12.50"
