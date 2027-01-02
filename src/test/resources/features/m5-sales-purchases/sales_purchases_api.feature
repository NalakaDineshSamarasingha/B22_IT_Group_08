@M5 @API
Feature: M5 Sales and Purchases API (225084U)
  Admin sales (SRS 6.5), Buy Plant (SRS 7.5) and My Purchases (SRS 7.6).
  "The standard plant" Boston Fern costs 25.00 and has a stock of 10.
  "The standard catalog" also has Areca Palm (stock 3) and Aloe Vera (out of stock).

  Scenario: TC_SAL_API_001 the Admin sells a plant
    Given the standard plant Boston Fern
    When the Admin sends POST "/api/admin/sales" with:
      """
      {"plantId": {Boston Fern}, "quantity": 2}
      """
    Then the response status is 201
    And the response body is:
      """
      {
        "success": true,
        "message": "Sale completed successfully",
        "data": {
          "id": "#number", "plantId": {Boston Fern}, "plantName": "Boston Fern",
          "quantity": 2, "unitPrice": 25.00, "totalPrice": 50.00, "soldDate": "#utc",
          "customer": "Admin", "customerType": "ADMIN", "customerId": null
        }
      }
      """
    And the stock of "Boston Fern" is 8

  Scenario: TC_SAL_API_002 selling more than the stock is rejected
    Given the standard plant Boston Fern
    When the Admin sends POST "/api/admin/sales" with:
      """
      {"plantId": {Boston Fern}, "quantity": 11}
      """
    Then the request is rejected with status 400 and the "quantity" error "Only 10 items available in stock"
    And the stock of "Boston Fern" is 10

  Scenario: TC_SAL_API_003 selling an out-of-stock plant is rejected
    Given the standard catalog
    When the Admin sends POST "/api/admin/sales" with:
      """
      {"plantId": {Aloe Vera}, "quantity": 1}
      """
    Then the request is rejected with status 409 and message "This plant is out of stock"
    And the stock of "Aloe Vera" is 0

  Scenario: TC_SAL_API_004 selling quantity 0 is rejected
    Given the standard plant Boston Fern
    When the Admin sends POST "/api/admin/sales" with:
      """
      {"plantId": {Boston Fern}, "quantity": 0}
      """
    Then the request is rejected with status 400 and the "quantity" error "Quantity must be greater than 0"

  Scenario: TC_SAL_API_005 selling a non-existent plant is rejected
    When the Admin sends POST "/api/admin/sales" with:
      """
      {"plantId": 99999, "quantity": 1}
      """
    Then the request is rejected with status 400 and the "plantId" error "Plant not found"

  Scenario: TC_SAL_API_006 the in-stock list leaves out plants without stock
    Given the standard catalog
    When the Admin sends GET "/api/admin/plants/in-stock"
    Then the response status is 200
    And the response body contains:
      """
      {
        "success": true,
        "message": "In-stock plants retrieved successfully",
        "data": [
          {"id": {Areca Palm}, "name": "Areca Palm", "price": 40.00, "quantity": 3, "label": "Areca Palm (Stock: 3)"},
          {"id": {Boston Fern}, "name": "Boston Fern", "price": 25.00, "quantity": 10, "label": "Boston Fern (Stock: 10)"}
        ]
      }
      """

  Scenario Outline: <id> <title>
    Given the standard plant Boston Fern
    And the Admin has sold 1 "Boston Fern"
    And the Client has bought 1 "Boston Fern"
    When the Admin sends GET "/api/admin/sales?<query>"
    Then the response is a list with message "Sales retrieved successfully" and the fields "id, plantId, plantName, quantity, unitPrice, totalPrice, soldDate, customer, customerType, customerId"
    And the rows in the response are:
      | customer | customerType |
      | Admin    | ADMIN        |

    Examples:
      | id             | title                             | query              |
      | TC_SAL_API_007 | filter by customer type ADMIN     | customerType=ADMIN |
      | TC_SAL_API_009 | search matches the customer Admin | search=ADMIN       |

  Scenario: TC_SAL_API_008 soldFrom after soldTo is rejected
    When the Admin sends GET "/api/admin/sales?soldFrom=2026-11-30&soldTo=2026-11-01"
    Then the request is rejected with status 400 and message "soldFrom must be on or before soldTo"

  # The stock is set to 7 by hand, because a purchase does not reduce it (BUG_M5_001).
  Scenario: TC_SAL_API_010 deleting a purchase returns the stock
    Given the standard plant Boston Fern
    And the Client has bought 3 "Boston Fern"
    And the stock of "Boston Fern" is set to 7
    When the Admin sends DELETE "/api/admin/sales/{last sale}"
    Then the response status is 200
    And the response body is:
      """
      {"success": true, "message": "Sale deleted successfully"}
      """
    And the stock of "Boston Fern" is 10
    When the Client sends GET "/api/client/purchases"
    Then the response has 0 results

  Scenario: TC_SAL_API_011 deleting a non-existent sale
    When the Admin sends DELETE "/api/admin/sales/99999"
    Then the request is rejected with status 404 and message "Sale not found"

  # Expected to FAIL until BUG_M5_001 is fixed: a purchase does not reduce the stock.
  @known-bug @BUG_M5_001
  Scenario: TC_SAL_API_012 a Client buys a plant
    Given the standard plant Boston Fern
    When the Client sends POST "/api/client/purchases" with:
      """
      {"plantId": {Boston Fern}, "quantity": 3}
      """
    Then the response status is 201
    And the response body contains:
      """
      {
        "success": true,
        "message": "Purchase completed successfully.",
        "data": {
          "id": "#number", "plantId": {Boston Fern}, "plantName": "Boston Fern",
          "quantity": 3, "unitPrice": 25.00, "totalPrice": 75.00, "purchaseDate": "#utc"
        }
      }
      """
    When the Admin sends GET "/api/admin/sales"
    Then the rows in the response are:
      | customer |
      | user     |
    And the stock of "Boston Fern" is 7

  Scenario: TC_SAL_API_013 buying a decimal quantity is rejected
    Given the standard plant Boston Fern
    When the Client sends POST "/api/client/purchases" with:
      """
      {"plantId": {Boston Fern}, "quantity": 1.5}
      """
    Then the request is rejected with status 400 and the "quantity" error "Quantity must be a whole number"

  Scenario: TC_SAL_API_014 a Guest cannot buy
    Given the standard plant Boston Fern
    When the Guest sends POST "/api/client/purchases" with:
      """
      {"plantId": {Boston Fern}, "quantity": 1}
      """
    Then the request is rejected with status 401 and message "Authentication required"
    And the stock of "Boston Fern" is 10

  # Expected to FAIL until BUG_M5_003 is fixed: every Client sees the purchases of all Clients.
  @known-bug @BUG_M5_003
  Scenario: TC_SAL_API_015 a Client sees only the own purchases
    Given the standard plant Boston Fern
    And the Client has bought 1 "Boston Fern"
    And Jane has bought 1 "Boston Fern"
    And Jane has bought 2 "Boston Fern"
    When the Client sends GET "/api/client/purchases"
    Then the response is a list with message "Purchases retrieved successfully" and the fields "id, plantId, plantName, quantity, unitPrice, totalPrice, purchaseDate"
    And the rows in the response are:
      | id                       |
      | {purchase of the Client} |
    And the response body contains:
      """
      {"data": {"content": [{"purchaseDate": "#utc"}]}}
      """
