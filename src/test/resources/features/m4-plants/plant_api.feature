@M4 @API
Feature: M4 Plant Management API (225079J)
  Creating plants: price, quantity, name and category rules (SRS 6.4).
  "The standard plant" is Boston Fern, in the category Ferns under Indoor.

  Background:
    Given the standard plant Boston Fern

  Scenario Outline: <id> <title>
    When the Admin sends POST "/api/admin/plants" with:
      """
      {"name": "<name>", "categoryId": {Ferns}, "price": <price>, "quantity": <quantity>}
      """
    Then the response status is 201
    And the response body contains:
      """
      {
        "success": true,
        "message": "Plant created successfully",
        "data": {
          "id": "#number", "name": "<name>", "categoryId": {Ferns}, "categoryName": "Ferns",
          "parentCategoryId": {Indoor}, "parentCategoryName": "Indoor",
          "price": <saved price>, "quantity": <saved quantity>, "lowStock": <low>
        }
      }
      """

    Examples:
      | id             | title                              | name            | price    | quantity | saved price | saved quantity | low   |
      | TC_PLT_API_001 | create a plant                     | Maidenhair Fern | 25.00    | 10       | 25.00       | 10             | false |
      | TC_PLT_API_002 | quantity 5 is not low stock        | Bird Nest Fern  | 12.50    | 5        | 12.50       | 5              | false |
      | TC_PLT_API_003 | maximum price 10000.00 is accepted | Royal Fern      | 10000.00 | 1        | 10000.00    | 1              | true  |
      | TC_PLT_API_007 | price 10.500 is accepted as 10.50  | Lady Fern       | 10.500   | 3        | 10.50       | 3              | true  |
      | TC_PLT_API_009 | numbers sent as text are accepted  | Cliff Fern      | "7.00"   | "3"      | 7.00        | 3              | true  |

  Scenario Outline: <id> <title> is rejected
    When the Admin sends POST "/api/admin/plants" with:
      """
      {"name": "<name>", "categoryId": {Ferns}, "price": <price>, "quantity": <quantity>}
      """
    Then the request is rejected with status 400 and the "<field>" error "<error>"
    And no plant named "<name>" was created

    Examples:
      | id             | title                      | name                       | price    | quantity | field    | error                                          |
      | TC_PLT_API_004 | price above 10000.00       | Tree Fern                  | 10000.01 | 1        | price    | Price cannot exceed 10000.00                   |
      | TC_PLT_API_006 | price with 3 decimals      | Staghorn Fern              | 10.555   | 3        | price    | Price can have at most 2 decimal places        |
      | TC_PLT_API_008 | price that is not a number | Holly Fern                 | "abc"    | 3        | price    | Price must be a number                         |
      | TC_PLT_API_010 | decimal quantity           | Oak Fern                   | 15       | 2.5      | quantity | Quantity must be a whole number                |
      | TC_PLT_API_011 | negative quantity          | Rabbit Fern                | 15       | -1       | quantity | Quantity cannot be negative                    |
      | TC_PLT_API_012 | name above 25 characters   | Abcdefghijklmnopqrstuvwxyz | 15       | 2        | name     | Plant name must be between 3 and 25 characters |

    # Expected to FAIL until BUG_M4_001 is fixed: a plant can be saved with price 0.
    @known-bug @BUG_M4_001
    Examples:
      | id             | title   | name       | price | quantity | field | error                        |
      | TC_PLT_API_005 | price 0 | Sword Fern | 0     | 3        | price | Price must be greater than 0 |

  Scenario: TC_PLT_API_013 a duplicate name with spaces and another letter case is rejected
    When the Admin sends POST "/api/admin/plants" with:
      """
      {"name": " boston FERN ", "categoryId": {Ferns}, "price": 20, "quantity": 2}
      """
    Then the request is rejected with status 409 and the "name" error "Plant name already exists"

  Scenario Outline: <id> <title> is rejected
    When the Admin sends POST "/api/admin/plants" with:
      """
      {"name": "Spider Plant", "categoryId": <category>, "price": 20, "quantity": 2}
      """
    Then the request is rejected with status 400 and the "categoryId" error "<error>"

    Examples:
      | id             | title                   | category | error                           |
      | TC_PLT_API_014 | a main category         | {Indoor} | Category must be a sub-category |
      | TC_PLT_API_015 | a non-existent category | 99999    | Category not found              |
