@M5 @UI
Feature: M5 Sales and Purchases UI (225084U)
  The Sales list and Sell Plant (SRS 6.5), Buy Plant (SRS 7.5) and My Purchases (SRS 7.6).
  "The standard plant" Boston Fern costs 25.00 and has a stock of 10.
  "The standard catalog" also has Areca Palm (stock 3) and Aloe Vera (out of stock).

  # The app always uses the current time for a sale, so both sales are made now, the Admin sale first.
  Scenario: TC_SAL_UI_001 the Sales list has the right columns, order and date format
    Given the standard plant Boston Fern
    And the Admin has sold 2 "Boston Fern"
    And the Client has bought 1 "Boston Fern"
    And the Admin is logged in
    When the Admin opens the Sales list
    Then the Sales list has the columns "Plant, Quantity, Total price, Sold date, Customer, Actions"
    And the Sales list shows the customers "user, Admin"
    And only the customer "Admin" has a grey badge
    And the Sales list shows the total prices "25.00, 50.00"
    And the Sales list shows the sold dates in Sri Lanka time

  Scenario: TC_SAL_UI_002 the customer type filter applies immediately
    Given the standard plant Boston Fern
    And the Admin has sold 2 "Boston Fern"
    And the Client has bought 1 "Boston Fern"
    And the Admin is logged in
    When the Admin opens the Sales list
    Then the Sales list shows the customers "user, Admin"
    When the Admin filters the Sales list by customer type "Client"
    Then the Sales list shows the customers "user"

  Scenario: TC_SAL_UI_003 Sold from after Sold to is rejected
    Given the standard plant Boston Fern
    And the Admin has sold 2 "Boston Fern"
    And the Admin is logged in
    When the Admin opens the Sales list
    Then the Sales list shows the customers "Admin"
    When the Admin searches for sales from "2026-11-30" to "2026-11-01"
    Then the Sold to error is '"Sold to" must be on or after "Sold from"'
    And the Sales list shows the customers "Admin"

  Scenario: TC_SAL_UI_004 the empty Sales list
    Given the Admin is logged in
    When the Admin opens the Sales list
    Then the Sales list is empty with the message "No sales found"

  Scenario: TC_SAL_UI_005 Sell Plant lists only plants in stock
    Given the standard catalog
    And the Admin is logged in
    When the Admin opens the Sales list
    And the Admin clicks Sell Plant
    Then the address is "/admin/sales/new"
    And the plants to sell are "Select a plant, Areca Palm (Stock: 3), Boston Fern (Stock: 10)"

  Scenario: TC_SAL_UI_006 sell a plant
    Given the standard plant Boston Fern
    And the Admin is logged in
    When the Admin opens the Sell Plant page
    And the Admin selects "Boston Fern (Stock: 10)" and types the quantity "4"
    Then the sale summary is: unit price "25.00" × "4" = total "100.00"
    When the Admin clicks Sell
    Then the address is "/admin/sales"
    And the page message is "Sale completed successfully"
    And the Sales list shows the customers "Admin"
    And the Sales list shows the quantities "4"
    And the Sales list shows the total prices "100.00"
    And the stock of "Boston Fern" is 6

  Scenario: TC_SAL_UI_007 selling more than the stock is rejected
    Given the standard catalog
    And the Admin is logged in
    When the Admin opens the Sell Plant page
    And the Admin selects "Areca Palm (Stock: 3)" and types the quantity "5"
    And the Admin clicks Sell
    Then the sell quantity error is "Only 3 items available in stock"
    And the address is "/admin/sales/new"
    And the stock of "Areca Palm" is 3

  Scenario: TC_SAL_UI_008 selling quantity 0 is rejected
    Given the standard plant Boston Fern
    And the Admin is logged in
    When the Admin opens the Sell Plant page
    And the Admin selects "Boston Fern (Stock: 10)" and types the quantity "0"
    And the Admin clicks Sell
    Then the sell quantity error is "Quantity must be greater than 0"

  # The stock is set to 8 by hand, because a purchase does not reduce it (BUG_M5_001).
  Scenario: TC_SAL_UI_009 deleting a purchase returns the stock
    Given the standard plant Boston Fern
    And the Client has bought 2 "Boston Fern"
    And the stock of "Boston Fern" is set to 8
    And the Admin is logged in
    When the Admin opens the Sales list
    And the Admin clicks Delete for the sale of "Boston Fern" to "user"
    Then a dialog asks 'Are you sure you want to delete the sale of 2 × "Boston Fern" to user? The quantity will be returned to stock.'
    When the dialog is confirmed
    Then the page message is "Sale deleted successfully"
    And the Plants page shows the quantity "10" for "Boston Fern"
    Given the Client is logged in
    When the Client opens My Purchases
    Then My Purchases is empty with the message "You have not made any purchases yet."

  Scenario: TC_SAL_UI_010 Buy Plant shows the details and updates the total
    Given the standard plant Boston Fern
    And the Client is logged in
    When the Client opens Buy Plant for "Boston Fern"
    Then Buy Plant shows the unit price "25.00"
    And Buy Plant shows the available stock "10"
    And Buy Plant shows the quantity "1"
    And Buy Plant shows the total price "25.00"
    When the Client types the buy quantity "3"
    Then Buy Plant shows the total price "75.00"

  # Expected to FAIL until BUG_M5_001 is fixed: a purchase does not reduce the stock.
  @known-bug @BUG_M5_001
  Scenario: TC_SAL_UI_011 buy a plant
    Given the standard plant Boston Fern
    And the Client is logged in
    When the Client opens Buy Plant for "Boston Fern"
    And the Client types the buy quantity "2"
    And the Client confirms the purchase
    Then the address is "/client/purchases"
    And the page message is "Purchase completed successfully."
    And My Purchases shows only 2 × "Boston Fern" for "25.00", total "50.00"
    And the stock of "Boston Fern" is 8

  Scenario: TC_SAL_UI_012 an out-of-stock plant cannot be bought
    Given the standard catalog
    And the Client is logged in
    When the Client opens Buy Plant for "Aloe Vera"
    Then the yellow message "This plant is out of stock" is shown and the purchase cannot be confirmed

  Scenario: TC_SAL_UI_013 the stock drops while the Client is buying
    Given the standard plant Boston Fern
    And the Client is logged in
    When the Client opens Buy Plant for "Boston Fern"
    And the Client types the buy quantity "8"
    And the Admin has sold 5 "Boston Fern"
    And the Client confirms the purchase
    Then the buy quantity error is "Only 5 items available in stock"
    And Buy Plant shows the available stock "5"
    And the address is "/client/plants/{Boston Fern}/buy"
    And the stock of "Boston Fern" is 5

  Scenario: TC_SAL_UI_014 a Client without purchases
    Given Newbie is logged in
    When the Client opens My Purchases
    Then My Purchases is empty with the message "You have not made any purchases yet."
    When the Client clicks Browse plants
    Then the address is "/client/plants"

  # Expected to FAIL until BUG_M5_002 (date in UTC) and BUG_M5_003 (purchases of all Clients) are fixed.
  @known-bug @BUG_M5_002 @BUG_M5_003
  Scenario: TC_SAL_UI_015 My Purchases shows the own purchases in Sri Lanka time
    Given the standard catalog
    And the Client has bought 2 "Boston Fern"
    And the price of "Boston Fern" is changed to 40.00
    And Jane has bought 1 "Areca Palm"
    And the Client is logged in
    When the Client opens My Purchases
    Then My Purchases has the columns "Plant, Quantity, Unit Price, Total Price, Purchase Date"
    And My Purchases can be sorted by "Plant, Quantity, Total Price, Purchase Date" only
    And My Purchases still shows the old unit price "25.00"
    And My Purchases has no Edit or Cancel button
    And My Purchases shows only the Client's own purchase of "Boston Fern", with the date in Sri Lanka time

  # Expected to FAIL until BUG_M5_004 is fixed: the page shows "Quantity must be at least 1" (SRS 7.5).
  @known-bug @BUG_M5_004
  Scenario: TC_SAL_UI_016 buying quantity 0 is rejected
    Given the standard plant Boston Fern
    And the Client is logged in
    When the Client opens Buy Plant for "Boston Fern"
    And the Client types the buy quantity "0"
    And the Client confirms the purchase
    Then Buy Plant shows the total price "–"
    And the buy quantity error is "Quantity must be greater than 0"
    When the Client sends GET "/api/client/purchases"
    Then the response has 0 results
