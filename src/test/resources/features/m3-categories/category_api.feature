@M3 @API
Feature: M3 Category Management API (224022X)
  Main categories and their sub-categories (SRS 6.3).
  "The standard categories" are Indoor and Outdoor, and Ferns under Indoor.

  Scenario: TC_CAT_API_001 create a main category
    When the Admin sends POST "/api/admin/categories" with:
      """
      {"name": "Indoor", "parentId": null}
      """
    Then the response status is 201
    And the response body contains:
      """
      {
        "success": true,
        "message": "Category created successfully",
        "data": {"id": "#number", "name": "Indoor", "parentId": null, "parentName": null}
      }
      """

  Scenario: TC_CAT_API_002 create a sub-category
    Given the standard categories
    When the Admin sends POST "/api/admin/categories" with:
      """
      {"name": "Palms", "parentId": {Indoor}}
      """
    Then the response status is 201
    And the response body contains:
      """
      {
        "success": true,
        "message": "Category created successfully",
        "data": {"id": "#number", "name": "Palms", "parentId": {Indoor}, "parentName": "Indoor"}
      }
      """

  Scenario Outline: <id> <title> is rejected
    Given the standard categories
    When the Admin sends POST "/api/admin/categories" with:
      """
      {"name": "<name>", "parentId": <parent>}
      """
    Then the request is rejected with status <status> and the "<field>" error "<error>"

    Examples:
      | id             | title                                 | name        | parent  | status | field    | error                                          |
      | TC_CAT_API_003 | empty name                            |             | null    | 400    | name     | Category name is required                      |
      | TC_CAT_API_004 | name below 3 characters               | Ab          | null    | 400    | name     | Category name must be between 3 and 10 characters |
      | TC_CAT_API_005 | name above 10 characters              | Abcdefghijk | null    | 400    | name     | Category name must be between 3 and 10 characters |
      | TC_CAT_API_006 | duplicate name in another letter case | INDOOR      | null    | 409    | name     | Category name already exists                   |
      | TC_CAT_API_007 | non-existent parent                   | Orchids     | 99999   | 400    | parentId | Parent category not found                      |
      | TC_CAT_API_008 | third-level category                  | Mini        | {Ferns} | 400    | parentId | Parent category must be a main category        |

  Scenario: TC_CAT_API_009 a category cannot be its own parent
    Given the standard categories
    When the Admin sends PUT "/api/admin/categories/{Outdoor}" with:
      """
      {"name": "Outdoor", "parentId": {Outdoor}}
      """
    Then the request is rejected with status 400 and the "parentId" error "A category cannot be its own parent"

  Scenario: TC_CAT_API_010 a main category with sub-categories cannot be moved
    Given the standard categories
    When the Admin sends PUT "/api/admin/categories/{Indoor}" with:
      """
      {"name": "Indoor", "parentId": {Outdoor}}
      """
    Then the request is rejected with status 400 and the "parentId" error "A category with sub-categories cannot be moved under another category"

  Scenario: TC_CAT_API_011 a sub-category with plants must stay a sub-category
    Given the standard plant Boston Fern
    When the Admin sends PUT "/api/admin/categories/{Ferns}" with:
      """
      {"name": "Ferns", "parentId": null}
      """
    Then the request is rejected with status 400 and the "parentId" error "A category with plants must stay a sub-category"

  Scenario: TC_CAT_API_012 a main category with 2 sub-categories cannot be deleted
    Given the standard categories
    And the categories:
      | name  | parent |
      | Palms | Indoor |
    When the Admin sends DELETE "/api/admin/categories/{Indoor}"
    Then the request is rejected with status 409 and message "Category cannot be deleted because it has 2 sub-categories."
    When the Admin sends GET "/api/admin/categories/{Indoor}"
    Then the response status is 200

  Scenario: TC_CAT_API_013 a sub-category with 1 plant cannot be deleted
    Given the standard plant Boston Fern
    When the Admin sends DELETE "/api/admin/categories/{Ferns}"
    Then the request is rejected with status 409 and message "Category cannot be deleted because it has 1 plant."

  Scenario: TC_CAT_API_014 an unused category is deleted
    Given the standard categories
    When the Admin sends DELETE "/api/admin/categories/{Outdoor}"
    Then the response status is 200
    And the response body is:
      """
      {"success": true, "message": "Category deleted successfully"}
      """
    When the Admin sends GET "/api/admin/categories/{Outdoor}"
    Then the response status is 404

  Scenario: TC_CAT_API_015 sort by parent ascending lists main categories first
    Given the standard categories
    And the categories:
      | name   | parent  |
      | Cactus | Outdoor |
      | Palms  | Indoor  |
    When the Admin sends GET "/api/admin/categories?sortBy=parent&sortDir=asc"
    Then the response status is 200
    And the response body contains:
      """
      {
        "success": true,
        "message": "Categories retrieved successfully",
        "data": {"page": 1, "size": 10, "totalElements": 5, "totalPages": 1, "first": true, "last": true}
      }
      """
    And the rows in the response are:
      | name    | parentName |
      | Indoor  |            |
      | Outdoor |            |
      | Ferns   | Indoor     |
      | Palms   | Indoor     |
      | Cactus  | Outdoor    |
