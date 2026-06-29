/**
 * Receipt text fixtures for parse accuracy testing.
 * Run: node scripts/test-parse-fixtures.mjs
 */

export const RECEIPT_FIXTURES = [
  {
    name: "Restaurant with sales tax",
    text: `THE CORNER BISTRO
123 Main Street
Toronto ON

Date: 2024-03-15

Burger & Fries        12.99
Soft Drink             2.50
Sub Total             15.49
Sales Tax              8.00
TOTAL                 23.49

Thank you!`,
    expected: {
      merchant: "THE CORNER BISTRO",
      total: 23.49,
      tax: 8.0,
      dateHigh: true,
      category: "Dining & Restaurants",
    },
  },
  {
    name: "Coffee shop",
    text: `STARBUCKS COFFEE
Store #4521
Mar 8, 2025

Grande Latte           5.75
GST                    0.29
TOTAL                  6.04

Visa **** 4242`,
    expected: {
      merchant: "STARBUCKS COFFEE",
      total: 6.04,
      tax: 0.29,
      category: "Dining & Restaurants",
    },
  },
  {
    name: "Office supplies",
    text: `STAPLES BUSINESS DEPOT
Invoice #88291
2025-01-22

Printer Paper          24.99
Pens (pack)             8.49
Subtotal               33.48
HST                     4.35
Amount Due             37.83`,
    expected: {
      merchant: "STAPLES BUSINESS DEPOT",
      total: 37.83,
      tax: 4.35,
      category: "Office & Supplies",
    },
  },
  {
    name: "Gas station",
    text: `SHELL CANADA
Highway 401

01/15/2025

Regular Unleaded
Volume: 45.2L
Price/L: 1.459

Fuel                  65.95
TOTAL                 65.95`,
    expected: {
      merchant: "SHELL CANADA",
      total: 65.95,
      category: "Gas & Fuel",
    },
  },
  {
    name: "Software subscription",
    text: `GitHub, Inc.
Payment Receipt

Date: 2024-11-01

GitHub Pro             4.00 USD
Tax                      0.00
Total                  4.00

Paid via Visa`,
    expected: {
      merchant: "GitHub, Inc.",
      total: 4.0,
      category: "Software & Subscriptions",
    },
  },
  {
    name: "Hotel",
    text: `MARRIOTT HOTELS
Confirmation: ABC123

Check-in: Dec 12, 2024

Room Charge           189.00
Resort Fee             25.00
Subtotal              214.00
Tax                    27.82
Grand Total           241.82`,
    expected: {
      merchant: "MARRIOTT HOTELS",
      total: 241.82,
      tax: 27.82,
      category: "Travel & Lodging",
    },
  },
  {
    name: "Uber receipt",
    text: `Uber
Trip on March 3, 2025

UberX Trip
Toronto -> Airport

Fare                   32.50
HST                     4.23
Total                  36.73

Paid with Apple Pay`,
    expected: {
      merchant: "Uber",
      total: 36.73,
      tax: 4.23,
      category: "Transit & Parking",
    },
  },
  {
    name: "Grocery",
    text: `COSTCO WHOLESALE
Warehouse #523

2025-02-28

Groceries             142.37
GST/HST                18.51
TOTAL                 160.88`,
    expected: {
      merchant: "COSTCO WHOLESALE",
      total: 160.88,
      tax: 18.51,
      category: "Groceries",
    },
  },
  {
    name: "Canadian retail",
    text: `CANADIAN TIRE
Store 045

15/06/2024

Tool Set               49.99
HST                     6.50
Balance Due            56.49`,
    expected: {
      merchant: "CANADIAN TIRE",
      total: 56.49,
      tax: 6.5,
      category: "Home & Hardware",
    },
  },
  {
    name: "Drugstore",
    text: `SHOPPERS DRUG MART
Store #1234
Toronto ON

2025-04-10

Tylenol                 12.99
Vitamins                 8.49
Subtotal                21.48
HST                      2.79
TOTAL                   24.27`,
    expected: {
      merchant: "SHOPPERS DRUG MART",
      total: 24.27,
      tax: 2.79,
      category: "Drugstore & Pharmacy",
    },
  },
  {
    name: "Payment confirmation",
    text: `PayPal Payment Confirmation

Merchant: Adobe Systems
Date: 2024-09-20

Creative Cloud          59.99
Tax                       7.80
Total Paid               67.79`,
    expected: {
      merchant: "Adobe Systems",
      total: 67.79,
      tax: 7.8,
      category: "Software & Subscriptions",
    },
  },
];
