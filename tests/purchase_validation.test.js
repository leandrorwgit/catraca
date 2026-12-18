const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidPartnerPurchase } = require('../purchase-validation');

test('partner purchase validator accepts a valid object payload', () => {
  assert.equal(isValidPartnerPurchase({ buyerEmail: 'buyer@example.com', cardNumber: '4000000000000001' }), true);
});

test('partner purchase validator rejects missing fields, numeric card and malformed email', () => {
  assert.equal(isValidPartnerPurchase({ buyerEmail: 'buyer@example.com' }), false);
  assert.equal(isValidPartnerPurchase({ cardNumber: '4000000000000001' }), false);
  assert.equal(isValidPartnerPurchase({ buyerEmail: 'buyer@example.com', cardNumber: 4000000000000001 }), false);
  assert.equal(isValidPartnerPurchase({ buyerEmail: 'bad-email', cardNumber: '4000000000000001' }), false);
});

test('partner purchase validator rejects non-object JSON values', () => {
  for (const value of [null, [], 42, 'buyer@example.com']) assert.equal(isValidPartnerPurchase(value), false);
});
