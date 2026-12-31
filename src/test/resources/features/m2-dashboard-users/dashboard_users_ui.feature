@M2 @UI
Feature: M2 Dashboard and User Management UI (225017U)
  The Dashboard (SRS 6.2) and the Users page (SRS 6.6).
  Jane is the Client "jane_doe". Users cannot be deleted, so Jane is registered once and then reused.

  Background:
    Given the Admin is logged in

  # Expected to FAIL until BUG_M2_004 is fixed: "View users" opens the Plants page.
  @known-bug @BUG_M2_004
  Scenario: TC_USR_UI_001 the Dashboard shows four cards with links
    When the Admin opens the Dashboard
    Then Dashboard is the active menu item
    And the Dashboard has these cards:
      | title        | numbers                         |
      | Categories   | Main categories, Sub-categories |
      | Plants       | Total plants, Low stock         |
      | Sales        | Total sales, Total revenue      |
      | Client Users | Total, Active, Inactive         |
    And the Dashboard links open these pages:
      | link            | address           |
      | View categories | /admin/categories |
      | View plants     | /admin/plants     |
      | View sales      | /admin/sales      |
      | View users      | /admin/users      |

  Scenario: TC_USR_UI_002 the category counts match the Category list
    Given the standard categories
    And the categories:
      | name   | parent  |
      | Palms  | Indoor  |
      | Cactus | Outdoor |
    When the Admin opens the Dashboard
    Then the Dashboard shows "2" as the number of "main categories"
    And the Dashboard shows "3" as the number of "sub categories"
    When the Admin sends GET "/api/admin/categories"
    Then the rows in the response are:
      | name    | parentName |
      | Indoor  |            |
      | Outdoor |            |
      | Ferns   | Indoor     |
      | Palms   | Indoor     |
      | Cactus  | Outdoor    |

  # Expected to FAIL until BUG_M2_003 is fixed: the Plants list also shows "Low" for quantity 5.
  @known-bug @BUG_M2_003
  Scenario: TC_USR_UI_003 the low stock count matches the Low badges
    Given the standard categories
    And the plants:
      | name        | category | price | stock |
      | Aloe Vera   | Ferns    | 25.00 | 0     |
      | Snake Plant | Ferns    | 25.00 | 4     |
      | Peace Lily  | Ferns    | 25.00 | 5     |
      | Boston Fern | Ferns    | 25.00 | 10    |
    When the Admin opens the Dashboard
    Then the Dashboard shows "4" as the number of "total plants"
    And the Dashboard shows "2" as the number of "low stock"
    And the Plants page shows 4 plants, and 2 of them have a Low badge

  Scenario: TC_USR_UI_004 the sales count and revenue match the Sales list
    Given the standard plant Boston Fern
    And the plants:
      | name      | category | price | stock |
      | Moss Fern | Ferns    | 25.50 | 10    |
    And the Admin has sold 2 "Boston Fern"
    And the Client has bought 1 "Moss Fern"
    When the Admin opens the Dashboard
    Then the Dashboard shows "2" as the number of "total sales"
    And the Dashboard shows "75.50" as the number of "total revenue"
    And the Sales page shows the total prices "25.50, 50.00"

  Scenario: TC_USR_UI_005 the user counts match the user list
    Given Jane is an inactive Client
    When the Admin opens the Dashboard
    Then the user counts on the Dashboard match the user list

  Scenario: TC_USR_UI_006 the user list has the right columns, order and date format
    Given Jane is an active Client
    When the Admin opens the Users page
    Then the user table has the columns "Username, Full Name, Email, Registered Date, Status, Action"
    And the user table shows the newest users first, with dates in Sri Lanka time
    And the user search box has the hint "Username or email"
    When the Admin searches the users for "admin"
    Then the user table does not show "admin"

  Scenario: TC_USR_UI_007 status badges and buttons
    Given Jane is an inactive Client
    When the Admin opens the Users page
    And the Admin searches the users for "user@qatraining.local"
    Then the user "user" has a green "Active" badge
    And the user "user" has the button "Deactivate"
    When the Admin searches the users for "jane_doe"
    Then the user "jane_doe" has a grey "Inactive" badge
    And the user "jane_doe" has the button "Activate"

  Scenario: TC_USR_UI_008 search ignores letter case
    Given Jane is an active Client
    When the Admin opens the Users page
    And the Admin searches the users for "JANE"
    Then the user table shows only "jane_doe"

  Scenario: TC_USR_UI_009 the status filter applies immediately
    Given Jane is an inactive Client
    When the Admin opens the Users page
    And the Admin filters the users by status "Inactive"
    Then the user table shows only "jane_doe"
    And the user "jane_doe" has a grey "Inactive" badge

  Scenario: TC_USR_UI_010 search without a match
    When the Admin opens the Users page
    And the Admin searches the users for "zzznomatch"
    Then the user table is empty with the message "No users found"

  Scenario: TC_USR_UI_011 deactivate a user
    Given Jane is an active Client
    When the Admin opens the Users page
    And the Admin searches the users for "jane_doe"
    And the Admin clicks "Deactivate" for the user "jane_doe"
    Then a dialog asks "Are you sure you want to deactivate jane_doe?"
    And the dialog title is "Deactivate user"
    And the dialog has the buttons "Cancel" and "Deactivate"
    When the dialog is confirmed
    Then the page message is "User deactivated successfully."
    And the user "jane_doe" has a grey "Inactive" badge

  # Expected to FAIL until BUG_M2_002 is fixed: Cancel still deactivates the user.
  @known-bug @BUG_M2_002
  Scenario: TC_USR_UI_012 cancelling the dialog changes nothing
    Given Jane is an active Client
    When the Admin opens the Users page
    And the Admin searches the users for "jane_doe"
    And the Admin clicks "Deactivate" for the user "jane_doe"
    And the dialog is cancelled
    Then the user "jane_doe" stays "ACTIVE"
    And the user "jane_doe" has a green "Active" badge
    And no page message is shown

  Scenario: TC_USR_UI_013 activate a user without a dialog
    Given Jane is an inactive Client
    When the Admin opens the Users page
    And the Admin searches the users for "jane_doe"
    And the Admin clicks "Activate" for the user "jane_doe"
    Then the page message is "User activated successfully."
    And no dialog is shown
    And the user "jane_doe" has a green "Active" badge

  Scenario: TC_USR_UI_014 only Activate and Deactivate are available
    Given Jane is an active Client
    When the Admin opens the Users page
    Then each user has exactly one button: Activate or Deactivate

  Scenario: TC_USR_UI_015 a deactivated Client is logged out
    Given Jane is an active Client
    And Jane has My Purchases open in another browser
    When the Admin opens the Users page
    And the Admin searches the users for "jane_doe"
    And the Admin clicks "Deactivate" for the user "jane_doe"
    And the dialog is confirmed
    Then the page message is "User deactivated successfully."
    When Jane refreshes the page
    Then Jane is sent to the login page with the message "Your account is inactive. Please contact support."

  # Expected to FAIL until BUG_M2_001 is fixed: the name is misspelled "QA Traning App" (SRS 2.1, 2.3).
  @known-bug @BUG_M2_001
  Scenario: TC_USR_UI_016 every Admin page shows the application name
    When the Admin opens the Dashboard
    Then the pages "Dashboard, Categories, Plants, Sales, Users" show the application name "QA Training App · Admin"
