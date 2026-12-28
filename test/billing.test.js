const test = require('node:test');
const assert = require('node:assert/strict');
const { getBill } = require('../src/billing');

// Easy-to-miss rule: use the newest price effective on or before the order date,
// not the first price row in the CSV and not a future price.
test('chooses latest applicable price and ignores future price and VOID rows', () => {
  const orders = [
    'order_id,date,item,qty,status',
    'A1,2026-03-01,Pizza,2,SERVED',
    'A1,2026-03-01,Pizza,1,VOID'
  ].join('\n');
  const prices = [
    'item,price,effective_from',
    'Pizza,100,2026-01-01',
    'Pizza,150,2026-02-15',
    'Pizza,200,2026-03-10'
  ].join('\n');

  const bill = getBill('A1', orders, prices);
  assert.equal(bill.lines.length, 1);
  assert.equal(bill.lines[0].unitPrice, 150);
  assert.equal(bill.total, 300);
});
