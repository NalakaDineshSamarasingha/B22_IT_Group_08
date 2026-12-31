@M1 @UI
Feature: M1 Access Control UI (225058U)
  Which pages a Guest, a Client and the Admin can open (SRS 5).

  Scenario Outline: <id> a Guest opening <address> is sent to the Admin login
    When the address "<address>" is opened
    Then the address is "/admin/login"
    And the Admin login page is shown without the Admin menu

    Examples:
      | id            | address          |
      | TC_ACC_UI_001 | /admin/plants    |
      | TC_ACC_UI_002 | /admin/dashboard |
      | TC_ACC_UI_003 | /admin/users     |
      | TC_ACC_UI_004 | /admin/sales/new |
      | TC_ACC_UI_006 | /admin           |

  Scenario: TC_ACC_UI_005 a Guest cannot open the Edit Category page
    Given the standard categories
    When the address "/admin/categories/edit/{Indoor}" is opened
    Then the address is "/admin/login"
    And the Admin login page is shown without the Admin menu

  Scenario: TC_ACC_UI_007 a Guest returns to My Purchases after login
    When the address "/client/purchases" is opened
    Then the address is "/client/login?returnTo=%2Fclient%2Fpurchases"
    When the Guest logs in as the Client on the login page
    Then the address is "/client/purchases"
    And the Client App shows the page "My Purchases"

  Scenario: TC_ACC_UI_008 a Guest returns to Buy Plant after login
    Given the standard plant Boston Fern
    When the address "/client/plants/{Boston Fern}/buy" is opened
    Then the address is "/client/login?returnTo=%2Fclient%2Fplants%2F{Boston Fern}%2Fbuy"
    And the Buy Plant form is not shown
    When the Guest logs in as the Client on the login page
    Then the address is "/client/plants/{Boston Fern}/buy"
    And the Buy Plant form for "Boston Fern" is shown

  Scenario: TC_ACC_UI_009 a Guest cannot open Buy Plant for an out-of-stock plant
    Given the standard catalog
    When the address "/client/plants/{Aloe Vera}/buy" is opened
    Then the address is "/client/login?returnTo=%2Fclient%2Fplants%2F{Aloe Vera}%2Fbuy"
    And the Buy Plant form is not shown

  Scenario: TC_ACC_UI_010 a Guest can open the catalog and the plant details
    Given the standard plant Boston Fern
    When the address "/client/plants" is opened
    And the Guest clicks the plant "Boston Fern" in the catalog
    Then the address is "/client/plants/{Boston Fern}"
    And the details of the plant "Boston Fern" are shown

  Scenario: TC_ACC_UI_011 the Admin login is not used by the Client App
    Given the Admin is logged in
    When the address "/admin/plants" is opened
    Then the address is "/admin/plants"
    When the address "/client/purchases" is opened
    Then the address starts with "/client/login"

  Scenario: TC_ACC_UI_012 the Client login is not used by the Admin App
    Given the Client is logged in
    When the address "/client/plants" is opened
    Then the Client App shows the username "user"
    When the address "/admin/dashboard" is opened
    Then the address is "/admin/login"
    And the Admin login page is shown without the Admin menu

  Scenario: TC_ACC_UI_013 a Client can open My Purchases
    Given the Client is logged in
    When the address "/client/purchases" is opened
    Then the Client App shows the page "My Purchases"
    And the address is "/client/purchases"

  Scenario: TC_ACC_UI_014 a Client can open Buy Plant
    Given the standard plant Boston Fern
    And the Client is logged in
    When the address "/client/plants/{Boston Fern}/buy" is opened
    Then the Buy Plant form for "Boston Fern" is shown
    And the address is "/client/plants/{Boston Fern}/buy"
    And it can be bought for "25.00", with "10" in stock

  Scenario: TC_ACC_UI_015 the Admin opens every page from the menu
    Given the Admin is logged in
    When the address "/admin/plants" is opened
    Then the Admin can open these pages from the menu: "Dashboard, Categories, Plants, Sales, Users"
