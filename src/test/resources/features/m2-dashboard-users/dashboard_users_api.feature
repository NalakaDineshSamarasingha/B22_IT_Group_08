@M2 @API
Feature: M2 Dashboard and User Management API (225017U)
  The dashboard summary (SRS 6.2) and the user APIs (SRS 6.6).
  Jane is the Client "jane_doe". Users cannot be deleted, so Jane is registered once and then reused.

  Scenario: TC_USR_API_001 the dashboard summary has all counts
    When the Admin sends GET "/api/admin/dashboard/summary"
    Then the response status is 200
    And the response body is:
      """
      {
        "success": true,
        "message": "Dashboard summary retrieved successfully",
        "data": {
          "categories": {"mainCategories": "#number", "subCategories": "#number"},
          "plants": {"total": "#number", "lowStock": "#number"},
          "sales": {"total": "#number", "revenue": "#number"},
          "users": {"total": "#number", "active": "#number", "inactive": "#number"}
        }
      }
      """

  Scenario: TC_USR_API_002 a Client cannot read the dashboard summary
    When the Client sends GET "/api/admin/dashboard/summary"
    Then the request is rejected with status 403 and message "You do not have permission to access this resource"

  Scenario: TC_USR_API_003 low stock counts quantities below 5
    Given the standard categories
    And the plants:
      | name        | category | price | stock |
      | Aloe Vera   | Ferns    | 25.00 | 0     |
      | Snake Plant | Ferns    | 25.00 | 4     |
      | Peace Lily  | Ferns    | 25.00 | 5     |
      | Boston Fern | Ferns    | 25.00 | 10    |
    When the Admin sends GET "/api/admin/dashboard/summary"
    Then the response body contains:
      """
      {"data": {"plants": {"total": 4, "lowStock": 2}}}
      """

  Scenario: TC_USR_API_004 revenue includes Admin sales and Client purchases
    Given the standard plant Boston Fern
    And the plants:
      | name      | category | price | stock |
      | Moss Fern | Ferns    | 25.50 | 10    |
    And the Admin has sold 2 "Boston Fern"
    And the Client has bought 1 "Moss Fern"
    When the Admin sends GET "/api/admin/dashboard/summary"
    Then the response body contains:
      """
      {"data": {"sales": {"total": 2, "revenue": 75.50}}}
      """

  Scenario: TC_USR_API_005 the user counts match the user list
    Given Jane is an inactive Client
    When the Admin sends GET "/api/admin/dashboard/summary"
    Then the user counts in the response match the user list

  Scenario: TC_USR_API_006 the user list shows Clients only, newest first
    Given Jane is an active Client
    When the Admin sends GET "/api/admin/users"
    Then the response is a list with message "Users retrieved successfully" and the fields "id, username, fullName, email, role, status, registeredAt"
    And the response body contains:
      """
      {"data": {"page": 1, "size": 10}}
      """
    And the users in the response are Clients only, newest first
    When the Admin sends GET "/api/admin/users?size=100"
    Then the users in the response include "jane_doe", but not "admin"

  Scenario: TC_USR_API_007 search matches the email in any letter case
    When the Admin sends GET "/api/admin/users?search=QATRAINING"
    Then the response is a list with message "Users retrieved successfully" and the fields "id, username, fullName, email, role, status, registeredAt"
    And the rows in the response are:
      | username | email                 |
      | user     | user@qatraining.local |

  Scenario: TC_USR_API_008 filter by INACTIVE
    Given Jane is an inactive Client
    When the Admin sends GET "/api/admin/users?status=INACTIVE"
    Then the response is a list with message "Users retrieved successfully" and the fields "id, username, fullName, email, role, status, registeredAt"
    And all users in the response have the status "INACTIVE"
    And the users in the response include "jane_doe", but not "user"

  Scenario: TC_USR_API_009 an invalid status filter is rejected
    When the Admin sends GET "/api/admin/users?status=BLOCKED"
    Then the request is rejected with status 400 and a message matching ".*status.*"

  Scenario: TC_USR_API_010 an invalid sortBy is rejected
    When the Admin sends GET "/api/admin/users?sortBy=email"
    Then the request is rejected with status 400 and a message matching "Invalid sortBy value. Allowed: (username, registeredDate|registeredDate, username)"

  Scenario: TC_USR_API_011 deactivate a user
    Given Jane is an active Client
    When the Admin sends PATCH "/api/admin/users/{Jane}/deactivate"
    Then the response status is 200
    And the response body is:
      """
      {
        "success": true,
        "message": "User deactivated successfully.",
        "data": {
          "id": {Jane}, "username": "jane_doe", "fullName": "Jane Doe", "email": "jane.doe@mail.com",
          "role": "CLIENT", "status": "INACTIVE", "registeredAt": "#utc"
        }
      }
      """

  Scenario: TC_USR_API_012 deactivating an inactive user is rejected
    Given Jane is an inactive Client
    When the Admin sends PATCH "/api/admin/users/{Jane}/deactivate"
    Then the request is rejected with status 409 and message "User is already inactive"

  Scenario: TC_USR_API_013 activate a user
    Given Jane is an inactive Client
    When the Admin sends PATCH "/api/admin/users/{Jane}/activate"
    Then the response status is 200
    And the response body is:
      """
      {
        "success": true,
        "message": "User activated successfully.",
        "data": {
          "id": {Jane}, "username": "jane_doe", "fullName": "Jane Doe", "email": "jane.doe@mail.com",
          "role": "CLIENT", "status": "ACTIVE", "registeredAt": "#utc"
        }
      }
      """

  Scenario: TC_USR_API_014 activating an active user is rejected
    When the Admin sends PATCH "/api/admin/users/{Client}/activate"
    Then the request is rejected with status 409 and message "User is already active"

  Scenario: TC_USR_API_015 the Admin account cannot be deactivated
    When the Admin sends PATCH "/api/admin/users/{Admin}/deactivate"
    Then the request is rejected with status 404 and message "User not found"
    When the Admin sends GET "/api/admin/users"
    Then the response status is 200
