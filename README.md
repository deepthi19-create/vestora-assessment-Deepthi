# Restaurant Bill Lookup

## Requirements
Install Node.js (LTS) from https://nodejs.org/.

## Run
1. Open this folder in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm start`.
4. Open http://localhost:3000 in your browser.
5. Try an order number such as `O112`.

## Test
Run `npm test`. The test checks that the newest price effective on the order date is used, future prices are ignored, and VOID rows are excluded.

## Git
Run these commands from this folder:
- `git init`
- `git add . && git commit -m "Initial bill lookup app"`
- Continue committing meaningful changes at least every 15 minutes.

## How it works
- `data/orders.csv` and `data/prices.csv` contain the supplied input files.
- `src/billing.js` contains the CSV parsing and pricing logic.
- `server.js` exposes `/api/bill?order_id=...`.
- `public/` contains the browser page.
- `test/billing.test.js` tests the date-based price selection rule.
