@M6 @API
Feature: M6 Registration and Plant Catalog API (225097L)
  Client registration (SRS 7.2) and the public plant catalog (SRS 7.3, 7.4).
  Users cannot be deleted, so every successful registration uses a new username.

  Scenario: TC_CLT_API_001 register a Client, without a token or password in the response
    Given a username and an email that are not registered yet
    When the Guest sends POST "/api/client/public/auth/register" with:
      """
      {
        "fullName": "John Silva", "email": "{new email}", "username": "{new username}",
        "password": "Secret123", "confirmPassword": "Secret123"
      }
      """
    Then the response status is 201
    And the response body is:
      """
      {
        "success": true,
        "message": "Registration successful. Please log in.",
        "data": {
          "id": "#number", "username": "{new username}", "fullName": "John Silva", "email": "{new email}",
          "role": "CLIENT", "status": "ACTIVE", "registeredAt": "#utc"
        }
      }
      """

  Scenario: TC_CLT_API_002 the role ADMIN in the request is ignored
    Given a username and an email that are not registered yet
    When the Guest sends POST "/api/client/public/auth/register" with:
      """
      {
        "fullName": "Eve Hacker", "email": "{new email}", "username": "{new username}",
        "password": "Secret123", "confirmPassword": "Secret123", "role": "ADMIN"
      }
      """
    Then the response status is 201
    And the response body contains:
      """
      {"data": {"username": "{new username}", "role": "CLIENT", "status": "ACTIVE"}}
      """
    And the new user has the role "CLIENT"

  Scenario Outline: <id> <title> is rejected
    Given a username and an email that are not registered yet
    When the Guest sends POST "/api/client/public/auth/register" with:
      """
      {
        "fullName": "Tom Lee", "email": "<email>", "username": "<username>",
        "password": "<password>", "confirmPassword": "<confirm>"
      }
      """
    Then the request is rejected with status <status> and the "<field>" error "<error>"

    Examples:
      | id             | title                                | email                  | username       | password  | confirm   | status | field           | error                                                                                   |
      | TC_CLT_API_003 | a taken username in capitals         | {new email}            | USER           | Secret123 | Secret123 | 409    | username        | Username is already taken                                                               |
      | TC_CLT_API_004 | the email of the Admin               | ADMIN@qatraining.local | {new username} | Secret123 | Secret123 | 409    | email           | Email is already registered                                                             |
      | TC_CLT_API_005 | an invalid email                     | mary@mail.c            | {new username} | Secret123 | Secret123 | 400    | email           | Please enter a valid email address                                                      |
      | TC_CLT_API_006 | a username below 4 characters        | {new email}            | tom            | Secret123 | Secret123 | 400    | username        | Username must be between 4 and 20 characters                                            |
      | TC_CLT_API_007 | a username with a hyphen             | {new email}            | tom-lee        | Secret123 | Secret123 | 400    | username        | Username can only contain letters, numbers and underscores                              |
      | TC_CLT_API_008 | a password without a capital letter  | {new email}            | {new username} | secret123 | secret123 | 400    | password        | Password must contain at least one uppercase letter, one lowercase letter and one number |
      | TC_CLT_API_009 | a different confirm password         | {new email}            | {new username} | Secret123 | Secret124 | 400    | confirmPassword | Passwords do not match                                                                  |

  Scenario: TC_CLT_API_010 a Guest reads the catalog
    Given the standard catalog
    When the Guest sends GET "/api/client/public/plants"
    Then the response is a list with message "Plants retrieved successfully" and the fields "id, name, categoryId, categoryName, parentCategoryName, categoryPath, price, stockStatus, stockLabel, canBuy"
    And the response body contains:
      """
      {
        "data": {
          "page": 1, "size": 12, "totalElements": 3,
          "content": [
            {"name": "Aloe Vera", "categoryPath": "Outdoor > Cactus", "price": 12.50,
             "stockStatus": "OUT_OF_STOCK", "stockLabel": "Out of Stock", "canBuy": false},
            {"name": "Areca Palm", "categoryPath": "Indoor > Palms", "price": 40.00,
             "stockStatus": "LOW_STOCK", "stockLabel": "Only 3 left", "canBuy": true},
            {"name": "Boston Fern", "categoryPath": "Indoor > Ferns", "price": 25.00,
             "stockStatus": "IN_STOCK", "stockLabel": "In Stock", "canBuy": true}
          ]
        }
      }
      """
    # The quantity is only shown for low stock
    And the rows in the response are:
      | name        | availableQuantity |
      | Aloe Vera   |                   |
      | Areca Palm  | 3                 |
      | Boston Fern |                   |
    And no plant in the response has the field "quantity"

  Scenario Outline: <id> <title>
    When the Guest sends GET "/api/client/public/plants<query>"
    Then the request is rejected with status <status> and message "<message>"

    Examples:
      | id             | title                   | query       | status | message                                   |
      | TC_CLT_API_011 | a non-existent plant    | /99999      | 404    | Plant not found                           |
      | TC_CLT_API_012 | page 0 is rejected      | ?page=0     | 400    | Page must be 1 or greater                 |
      | TC_CLT_API_013 | size 101 is rejected    | ?size=101   | 400    | Size must be between 1 and 100            |
      | TC_CLT_API_014 | an invalid sortDir      | ?sortDir=up | 400    | Invalid sortDir value. Allowed: asc, desc |

  Scenario: TC_CLT_API_015 a public API ignores an invalid token
    Given the standard catalog
    When someone sends GET "/api/client/public/categories" with the token "invalid-token-123"
    Then the response status is 200
    And the response body contains:
      """
      {
        "success": true,
        "message": "Categories retrieved successfully",
        "data": [
          {"id": {Indoor}, "name": "Indoor",
           "subCategories": [{"id": {Ferns}, "name": "Ferns"}, {"id": {Palms}, "name": "Palms"}]},
          {"id": {Outdoor}, "name": "Outdoor", "subCategories": [{"id": {Cactus}, "name": "Cactus"}]}
        ]
      }
      """

  # Expected to FAIL until BUG_M6_001 is fixed: login answers 404 "User not found".
  @known-bug @BUG_M6_001
  Scenario: TC_CLT_API_016 a Client registered through the API can log in
    Given a username and an email that are not registered yet
    When the Guest sends POST "/api/client/public/auth/register" with:
      """
      {
        "fullName": "Ravi Kumar", "email": "{new email}", "username": "{new username}",
        "password": "Secret123", "confirmPassword": "Secret123"
      }
      """
    Then the response status is 201
    When the Guest sends POST "/api/client/public/auth/login" with:
      """
      {"username": "{new username}", "password": "Secret123"}
      """
    Then the response status is 200
    And the response body contains:
      """
      {"success": true, "message": "Login successful", "data": {"token": "#text"}}
      """
