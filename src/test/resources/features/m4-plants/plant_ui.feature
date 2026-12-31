@M4 @UI
Feature: M4 Plant Management UI (225079J)
  The Plants list, Add Plant and Edit Plant pages (SRS 6.4).
  "The standard catalog" is Boston Fern (stock 10), Areca Palm (stock 3) and Aloe Vera (out of stock).

  Background:
    Given the Admin is logged in

  Scenario: TC_PLT_UI_001 the list has the right columns, order and paging
    Given the standard plant Boston Fern
    And the plants:
      | name   | category | price | stock |
      | K Fern | Ferns    | 25.00 | 10    |
      | J Fern | Ferns    | 25.00 | 10    |
      | I Fern | Ferns    | 25.00 | 10    |
      | H Fern | Ferns    | 25.00 | 10    |
      | G Fern | Ferns    | 25.00 | 10    |
      | F Fern | Ferns    | 25.00 | 10    |
      | E Fern | Ferns    | 25.00 | 10    |
      | D Fern | Ferns    | 25.00 | 10    |
      | C Fern | Ferns    | 25.00 | 10    |
      | A Fern | Ferns    | 25.00 | 10    |
    When the Admin opens the Plants list
    Then the Plants list has the columns "Name, Category, Price, Quantity, Actions"
    And the Plants list shows "A Fern, Boston Fern, C Fern, D Fern, E Fern, F Fern, G Fern, H Fern, I Fern, J Fern"
    And the plant "Boston Fern" is listed in "Ferns" under "Indoor"
    And the plant "Boston Fern" is listed with price "25.00" and quantity "10"
    And all 10 plants on the page have an Edit and a Delete button

  # Expected to FAIL until BUG_M2_003 is fixed: quantity 5 also shows "Low".
  @known-bug @BUG_M2_003
  Scenario: TC_PLT_UI_002 the Low badge is shown below quantity 5
    Given the standard categories
    And the plants:
      | name        | category | price | stock |
      | Aloe Vera   | Ferns    | 25.00 | 0     |
      | Snake Plant | Ferns    | 25.00 | 4     |
      | Peace Lily  | Ferns    | 25.00 | 5     |
    When the Admin opens the Plants list
    Then the plant "Aloe Vera" has a yellow Low badge
    And the plant "Snake Plant" has a yellow Low badge
    And the plant "Peace Lily" has no Low badge

  Scenario: TC_PLT_UI_003 search is partial and ignores letter case
    Given the standard catalog
    When the Admin opens the Plants list
    And the Admin searches the Plants list for "FERN"
    Then the Plants list shows "Boston Fern"

  Scenario: TC_PLT_UI_004 filter by all plants of a main category
    Given the standard catalog
    When the Admin opens the Plants list
    Then the plant category filter has the options "All, All Indoor, Ferns, Palms, All Outdoor, Cactus"
    When the Admin filters the Plants list by category "All Indoor"
    Then the Plants list shows "Areca Palm, Boston Fern"

  Scenario: TC_PLT_UI_005 sort by price descending
    Given the standard plant Boston Fern
    And the plants:
      | name       | category | price  | stock |
      | Royal Fern | Ferns    | 100.00 | 10    |
      | Lady Fern  | Ferns    | 5.00   | 10    |
    When the Admin opens the Plants list
    And the Admin sorts the Plants list by "Price"
    Then the Plants list shows the prices "5.00, 25.00, 100.00"
    When the Admin sorts the Plants list by "Price"
    Then the Plants list shows the prices "100.00, 25.00, 5.00"

  Scenario: TC_PLT_UI_006 search without a match
    Given the standard plant Boston Fern
    When the Admin opens the Plants list
    And the Admin searches the Plants list for "zzz"
    Then the Plants list is empty with the message "No plants found"

  Scenario: TC_PLT_UI_007 add a plant
    Given the standard plant Boston Fern
    When the Admin opens the Plants list
    And the Admin clicks Add Plant
    Then the address is "/admin/plants/add"
    When the Admin saves the plant form with:
      | name     | Snake Plant |
      | category | Ferns       |
      | price    | 18.5        |
      | quantity | 7           |
    Then the address is "/admin/plants"
    And the page message is "Plant created successfully"
    And the plant "Snake Plant" is listed with price "18.50" and quantity "7"

  Scenario: TC_PLT_UI_008 an empty form shows all required messages
    When the Admin opens the Add Plant page
    And the Admin saves the empty plant form
    Then the plant form shows the name error "Plant name is required"
    And the plant form shows the category error "Category is required"
    And the plant form shows the price error "Price is required"
    And the plant form shows the quantity error "Quantity is required"

  Scenario: TC_PLT_UI_009 the category dropdown groups the sub-categories
    Given the standard categories
    And the categories:
      | name  | parent |
      | Palms | Indoor |
    When the Admin opens the Add Plant page
    Then the category dropdown has the options "Select a category, Ferns, Palms"
    And the options "Ferns, Palms" are grouped under "Indoor"

  Scenario: TC_PLT_UI_010 a price above the maximum is rejected
    Given the standard plant Boston Fern
    When the Admin opens the Add Plant page
    And the Admin saves the plant form with:
      | name     | Golden Fern |
      | category | Ferns       |
      | price    | 10000.01    |
      | quantity | 1           |
    Then the plant form shows the price error "Price cannot exceed 10000.00"
    When the Admin opens the Plants list
    Then the Plants list shows "Boston Fern"

  Scenario: TC_PLT_UI_011 a price that is not a number is rejected
    Given the standard plant Boston Fern
    When the Admin opens the Add Plant page
    And the Admin saves the plant form with:
      | name     | Golden Fern |
      | category | Ferns       |
      | price    | ten         |
      | quantity | 1           |
    Then the plant form shows the price error "Price must be a number"

  Scenario: TC_PLT_UI_012 a duplicate name is rejected
    Given the standard plant Boston Fern
    When the Admin opens the Add Plant page
    And the Admin saves the plant form with:
      | name     | " boston fern " |
      | category | Ferns           |
      | price    | 10              |
      | quantity | 1               |
    Then the plant form shows the name error "Plant name already exists"

  Scenario: TC_PLT_UI_013 edit the price
    Given the standard plant Boston Fern
    When the Admin opens the Edit page of the plant "Boston Fern"
    And the Admin saves the plant form with:
      | price | 30 |
    Then the address is "/admin/plants"
    And the page message is "Plant updated successfully"
    And the plant "Boston Fern" is listed with price "30.00" and quantity "10"

  Scenario: TC_PLT_UI_014 delete a plant without sales
    Given the standard plant Boston Fern
    And the plants:
      | name        | category | price | stock |
      | Snake Plant | Ferns    | 25.00 | 10    |
    When the Admin opens the Plants list
    And the Admin clicks Delete for the plant "Snake Plant"
    Then a dialog asks 'Are you sure you want to delete the plant "Snake Plant"?'
    And the dialog has the buttons "Cancel" and "Delete"
    When the dialog is confirmed
    Then the page message is "Plant deleted successfully"
    And the Plants list shows "Boston Fern"

  Scenario: TC_PLT_UI_015 a plant with a sale cannot be deleted
    Given the standard plant Boston Fern
    And the Admin has sold 1 "Boston Fern"
    When the Admin opens the Plants list
    And the Admin clicks Delete for the plant "Boston Fern"
    And the dialog is confirmed
    Then the page message is "Plant cannot be deleted because it has sales records."
    And the Plants list shows "Boston Fern"
