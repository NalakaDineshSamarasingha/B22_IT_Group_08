@M3 @UI
Feature: M3 Category Management UI (224022X)
  The Category list, Add Category and Edit Category pages (SRS 6.3).
  "The standard categories" are Indoor and Outdoor, and Ferns under Indoor.

  Background:
    Given the Admin is logged in

  Scenario: TC_CAT_UI_001 the list shows 10 categories per page, sorted by ID
    Given the categories:
      | name     | parent  |
      | Indoor   |         |
      | Outdoor  |         |
      | Garden   |         |
      | Shrubs   |         |
      | Trees    |         |
      | Climbers |         |
      | Aquatic  |         |
      | Bulbs    |         |
      | Herbs    |         |
      | Mosses   |         |
      | Ferns    | Indoor  |
      | Cactus   | Outdoor |
    When the Admin opens the Category list
    Then the Category list has the columns "ID, Name, Parent, Actions"
    And the Category list shows "Indoor, Outdoor, Garden, Shrubs, Trees, Climbers, Aquatic, Bulbs, Herbs, Mosses"
    And the Category list shows "—" as the parent of "Indoor"
    And the Category list summary is "Showing 1–10 of 12 categories"
    And all 10 categories on the page have an Edit and a Delete button
    When the Admin goes to page 2 of the Category list
    Then the Category list shows "Ferns, Cactus"
    And the Category list shows "Indoor" as the parent of "Ferns"
    And the Category list summary is "Showing 11–12 of 12 categories"

  Scenario: TC_CAT_UI_002 search is partial and ignores letter case
    Given the standard categories
    When the Admin opens the Category list
    And the Admin searches the Category list for "DOO"
    Then the Category list shows "Indoor, Outdoor"

  Scenario: TC_CAT_UI_003 the parent filter applies immediately
    Given the standard categories
    And the categories:
      | name   | parent  |
      | Palms  | Indoor  |
      | Cactus | Outdoor |
    When the Admin opens the Category list
    Then the parent filter has the options "All, Indoor, Outdoor"
    When the Admin filters the Category list by parent "Indoor"
    Then the Category list shows "Ferns, Palms"

  Scenario: TC_CAT_UI_004 sort by parent descending lists main categories last
    Given the standard categories
    And the categories:
      | name   | parent  |
      | Cactus | Outdoor |
    When the Admin opens the Category list
    And the Admin sorts the Category list by "Parent"
    Then the Category list shows "Indoor, Outdoor, Ferns, Cactus"
    When the Admin sorts the Category list by "Parent"
    Then the Category list shows "Cactus, Ferns, Indoor, Outdoor"

  Scenario: TC_CAT_UI_005 add a main category
    When the Admin opens the Category list
    And the Admin clicks Add Category
    Then the address is "/admin/categories/add"
    When the Admin saves the category name "Herbs"
    Then the address is "/admin/categories"
    And the page message is "Category created successfully"
    And the Category list shows "—" as the parent of "Herbs"

  Scenario: TC_CAT_UI_006 an empty name shows the required message
    Given the standard categories
    When the Admin opens the Add Category page
    And the Admin saves the category name ""
    Then the category name error is "Category name is required"
    When the Admin opens the Category list
    Then the Category list shows "Indoor, Outdoor, Ferns"

  Scenario: TC_CAT_UI_007 a name above 10 characters shows the length message
    When the Admin opens the Add Category page
    And the Admin saves the category name "Flowerpots1"
    Then the category name error is "Category name must be between 3 and 10 characters"

  Scenario: TC_CAT_UI_008 the parent dropdown lists only main categories
    Given the standard categories
    When the Admin opens the Add Category page
    Then the parent dropdown has the options "None (main category), Indoor, Outdoor"

  Scenario: TC_CAT_UI_009 the category being edited is not in its parent dropdown
    Given the standard categories
    When the Admin opens the Edit page of the category "Outdoor"
    Then the parent dropdown has the options "None (main category), Indoor"

  Scenario: TC_CAT_UI_010 update a category name
    Given the standard categories
    When the Admin opens the Edit page of the category "Outdoor"
    And the Admin saves the category name "Garden"
    Then the address is "/admin/categories"
    And the page message is "Category updated successfully"
    And the Category list shows "Indoor, Garden, Ferns"

  Scenario: TC_CAT_UI_011 delete an unused category
    Given the standard categories
    And the categories:
      | name  | parent |
      | Herbs |        |
    When the Admin opens the Category list
    And the Admin clicks Delete for the category "Herbs"
    Then a dialog asks 'Are you sure you want to delete the category "Herbs"?'
    And the dialog has the buttons "Cancel" and "Delete"
    When the dialog is confirmed
    Then the page message is "Category deleted successfully"
    And the Category list shows "Indoor, Outdoor, Ferns"

  Scenario: TC_CAT_UI_012 a category with 1 sub-category cannot be deleted
    Given the categories:
      | name    | parent  |
      | Outdoor |         |
      | Cactus  | Outdoor |
    When the Admin opens the Category list
    And the Admin clicks Delete for the category "Outdoor"
    And the dialog is confirmed
    Then the page message is "Category cannot be deleted because it has 1 sub-category."
    And the Category list shows "Outdoor, Cactus"

  Scenario: TC_CAT_UI_013 editing a non-existent category shows not found
    When the Admin opens the Edit page of category ID 99999
    Then "Category not found" is shown instead of the category form
    When the Admin clicks Back to categories
    Then the address is "/admin/categories"

  Scenario: TC_CAT_UI_014 a duplicate sub-category name is rejected
    Given the standard categories
    When the Admin opens the Add Category page
    And the Admin saves the category name " ferns " under the parent "Indoor"
    Then the category name error is "Category name already exists"
    When the Admin opens the Category list
    Then the Category list shows "Indoor, Outdoor, Ferns"

  Scenario: TC_CAT_UI_015 Cancel returns to the list without saving
    Given the standard categories
    When the Admin opens the Add Category page
    And the Admin types the category name "Bonsai"
    And the Admin cancels the category form
    Then the address is "/admin/categories"
    And the Category list shows "Indoor, Outdoor, Ferns"

  # Expected to FAIL until BUG_M3_002 is fixed: Reset leaves the old text in the search box (SRS 2.4).
  @known-bug @BUG_M3_002
  Scenario: TC_CAT_UI_016 Reset clears the search box
    Given the standard categories
    And the categories:
      | name  | parent |
      | Trees |        |
    When the Admin opens the Category list
    And the Admin searches the Category list for "ree"
    Then the Category list shows "Trees"
    When the Admin sorts the Category list by "Name"
    Then the address is "/admin/categories?search=ree&sortBy=name"
    When the Admin resets the Category list
    Then the address is "/admin/categories"
    And the Category list shows "Indoor, Outdoor, Ferns, Trees"
    And the parent filter is back to All
    And the category search box is empty
