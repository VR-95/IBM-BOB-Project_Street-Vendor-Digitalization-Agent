import test from 'node:test';
import assert from 'node:assert/strict';
import { detectVendorContext, retrieveKnowledge } from './knowledgeBase.js';

test('detectVendorContext identifies Pune Camp fruit vendor accurately', () => {
  const ctx = detectVendorContext("I sell fresh fruit in Pune's Camp area");
  assert.equal(ctx.city, 'Pune');
  assert.equal(ctx.businessCategory, 'produce');
  assert.equal(ctx.isFoodVendor, true);
  assert.equal(ctx.location, 'Pune Camp');
});

test('detectVendorContext identifies Dadar vada pav Hinglish vendor accurately', () => {
  const ctx = detectVendorContext('Main Dadar station ke bahar vada pav bechta hoon');
  assert.equal(ctx.city, 'Mumbai');
  assert.equal(ctx.businessCategory, 'street_food');
  assert.match(ctx.businessType, /Vada Pav/i);
  assert.equal(ctx.location, 'Dadar Station, Mumbai');
});

test('detectVendorContext identifies Mumbai temple flower vendor', () => {
  const ctx = detectVendorContext('Flower and garland stall near Mumbai temple');
  assert.equal(ctx.city, 'Mumbai');
  assert.equal(ctx.businessCategory, 'flowers');
  assert.equal(ctx.isFoodVendor, false);
});

test('retrieveKnowledge guarantees coverage across govt_schemes, digital_onboarding, and hyperlocal_insights', () => {
  const { chunks } = retrieveKnowledge("I sell fresh fruit in Pune's Camp area", 6);
  assert.equal(chunks.length, 6);

  const categories = new Set(chunks.map((c: { category: string }) => c.category));
  assert.ok(categories.has('govt_schemes'), 'should include govt_schemes');
  assert.ok(categories.has('digital_onboarding'), 'should include digital_onboarding');
  assert.ok(categories.has('hyperlocal_insights'), 'should include hyperlocal_insights');

  const ids = chunks.map((c: { id: string }) => c.id);
  assert.ok(ids.includes('govt-pm-svanidhi'), 'should retrieve PM SVANidhi chunk');
  assert.ok(ids.includes('digital-upi-qr'), 'should retrieve UPI QR chunk');
  assert.ok(ids.includes('hub-pune-camp'), 'should retrieve Pune Camp hyperlocal chunk');
});
