import test from 'node:test';
import assert from 'node:assert/strict';
import {searchCommands} from '../src/commands.js';
import {readTheme, resolveTheme, THEME_KEY} from '../src/theme-setting.js';
import {fitBox} from '../src/map-framing.js';

const list = [{label: 'Đội bay', keywords: 'fleet'}, {label: 'Lịch bay', keywords: 'schedule'}, {label: 'AA-101 · Airbus A321neo'}, {label: 'Hà Nội ↔ Đà Nẵng'}];
const labels = q => searchCommands(list, q).map(c => c.label);

test('quick search ignores accents and case and needs every word', () => {
  assert.deepEqual(labels('doi bay'), ['Đội bay']);
  assert.deepEqual(labels('da nang'), ['Hà Nội ↔ Đà Nẵng']);
  assert.deepEqual(labels('A321'), ['AA-101 · Airbus A321neo']);
  assert.deepEqual(labels('fleet xyz'), []);
  assert.deepEqual(labels('SCHEDULE'), ['Lịch bay']);
});
test('an empty query lists commands in order, up to the limit', () => {
  assert.deepEqual(searchCommands(list, '  ', 2), list.slice(0, 2));
});
test('appearance falls back to the system for missing, unknown or blocked storage', () => {
  const store = v => ({getItem: k => k === THEME_KEY ? v : null});
  assert.equal(readTheme(store('dark')), 'dark');
  assert.equal(readTheme(store('neon')), 'system');
  assert.equal(readTheme({getItem() { throw Error('blocked'); }}), 'system');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('light', true), 'light');
});
test('a fitted map keeps one scale and places the whole box inside the free area', () => {
  const box = {x: 700, y: 100, w: 200, h: 90}, size = {w: 1400, h: 700}, inset = {top: 110, right: 450, bottom: 120, left: 50}, f = fitBox(box, size, inset), scale = f.w / size.w;
  assert.ok(Math.abs(scale - f.h / size.h) < 1e-9);
  assert.ok((box.x - f.x) / scale >= inset.left - 1e-6);
  assert.ok((box.x + box.w - f.x) / scale <= size.w - inset.right + 1e-6);
  assert.ok((box.y - f.y) / scale >= inset.top - 1e-6);
  assert.ok((box.y + box.h - f.y) / scale <= size.h - inset.bottom + 1e-6);
});
