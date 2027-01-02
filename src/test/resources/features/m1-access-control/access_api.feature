@M1 @API
Feature: M1 Access Control API (225058U)
  Who may call which API: Guests, Clients and Admins (SRS 5).

  Scenario Outline: <id> <who> cannot call <path>
    When <who> sends GET "<path>"
    Then the request is rejected with status <status> and message "<message>"

    Examples:
      | id             | who        | path                  | status | message                                            |
      | TC_ACC_API_001 | the Guest  | /api/admin/categories | 401    | Authentication required                            |
      | TC_ACC_API_002 | the Client | /api/admin/plants     | 403    | You do not have permission to access this resource |
      | TC_ACC_API_003 | the Admin  | /api/client/me        | 403    | You do not have permission to access this resource |
      | TC_ACC_API_008 | the Guest  | /api/client/me        | 401    | Authentication required                            |

  Scenario: TC_ACC_API_004 a malformed token is rejected
    When someone sends GET "/api/client/purchases" with the token "abc.invalid.token"
    Then the request is rejected with status 401 and message "Invalid or expired token"

  # Skipped unless JWT_SECRET is set (see README).
  Scenario: TC_ACC_API_005 an expired token is rejected
    Given the Client's token, already expired, is saved as "expired token"
    When someone sends GET "/api/client/me" with the token "{expired token}"
    Then the request is rejected with status 401 and message "Invalid or expired token"

  Scenario: TC_ACC_API_006 a token edited to the role ADMIN is rejected
    Given the Client's token, edited to the role "ADMIN", is saved as "edited token"
    When someone sends GET "/api/admin/users" with the token "{edited token}"
    Then the request is rejected with status 401 and message "Invalid or expired token"

  Scenario: TC_ACC_API_007 a Client reads the own account details, without a password
    When the Client sends GET "/api/client/me"
    Then the response status is 200
    And the response body is:
      """
      {
        "success": true,
        "message": "Account details retrieved successfully",
        "data": {
          "id": {Client}, "username": "user", "fullName": "Test Client", "email": "user@qatraining.local",
          "role": "CLIENT", "status": "ACTIVE", "registeredAt": "#utc"
        }
      }
      """

  Scenario: TC_ACC_API_009 a Client cannot create a category
    When the Client sends POST "/api/admin/categories" with:
      """
      {"name": "Hacked", "parentId": null}
      """
    Then the request is rejected with status 403 and message "You do not have permission to access this resource"
    When the Admin sends GET "/api/admin/categories?search=Hacked"
    Then the response has 0 results

  Scenario: TC_ACC_API_010 a Guest cannot delete a plant
    Given the standard plant Boston Fern
    When the Guest sends DELETE "/api/admin/plants/{Boston Fern}"
    Then the request is rejected with status 401 and message "Authentication required"
    When the Admin sends GET "/api/admin/plants/{Boston Fern}"
    Then the response status is 200

  Scenario: TC_ACC_API_011 a Client cannot deactivate a user
    When the Client sends PATCH "/api/admin/users/{Client}/deactivate"
    Then the request is rejected with status 403 and message "You do not have permission to access this resource"
    And the status of user "user" is "ACTIVE"

  Scenario: TC_ACC_API_012 a Client cannot use the Admin sales API
    Given the standard plant Boston Fern
    When the Client sends POST "/api/admin/sales" with:
      """
      {"plantId": {Boston Fern}, "quantity": 1}
      """
    Then the request is rejected with status 403 and message "You do not have permission to access this resource"
    And the stock of "Boston Fern" is 10

  Scenario: TC_ACC_API_013 the Admin cannot buy as a Client
    Given the standard plant Boston Fern
    When the Admin sends POST "/api/client/purchases" with:
      """
      {"plantId": {Boston Fern}, "quantity": 1}
      """
    Then the request is rejected with status 403 and message "You do not have permission to access this resource"
    And the stock of "Boston Fern" is 10
    When the Admin sends GET "/api/admin/sales"
    Then the response has 0 results

  Scenario: TC_ACC_API_014 a Guest cannot read buy information
    Given the standard plant Boston Fern
    When the Guest sends GET "/api/client/plants/{Boston Fern}/buy-info"
    Then the request is rejected with status 401 and message "Authentication required"

  Scenario: TC_ACC_API_015 the Admin can read the public plant list
    Given the standard catalog
    When the Admin sends GET "/api/client/public/plants"
    Then the response is a list with message "Plants retrieved successfully" and the fields "id, name, categoryId, categoryName, parentCategoryName, categoryPath, price, stockStatus, stockLabel, canBuy"
    And the rows in the response are:
      | name        | availableQuantity |
      | Aloe Vera   |                   |
      | Areca Palm  | 3                 |
      | Boston Fern |                   |

  Scenario: TC_ACC_API_016 a Client can read the public category list
    Given the standard categories
    When the Client sends GET "/api/client/public/categories"
    Then the response status is 200
    And the response body contains:
      """
      {
        "success": true,
        "message": "Categories retrieved successfully",
        "data": [
          {"id": {Indoor}, "name": "Indoor", "subCategories": [{"id": {Ferns}, "name": "Ferns"}]},
          {"id": {Outdoor}, "name": "Outdoor", "subCategories": []}
        ]
      }
      """
