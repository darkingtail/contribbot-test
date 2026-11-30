import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeTodos } from './summarizeTodos.mjs';

const cases = [
  ['empty array', [], { total: 0, active: 0, done: 0, paused: 0 }],
  ['mixed statuses', [
    { status: 'active' }, { status: 'done' }, { status: 'active' },
  ], { total: 3, active: 2, done: 1, paused: 0 }],
  ['all active', [
    { status: 'active' }, { status: 'active' },
  ], { total: 2, active: 2, done: 0, paused: 0 }],
  ['all done', [
    { status: 'done' }, { status: 'done' },
  ], { total: 2, active: 0, done: 2, paused: 0 }],
  ['archived entries of both statuses are excluded', [
    { status: 'active', archived: true },
    { status: 'done', archived: true },
    { status: 'active' },
    { status: 'done' },
  ], { total: 2, active: 1, done: 1, paused: 0 }],
  ['all archived', [
    { status: 'active', archived: true },
    { status: 'done', archived: true },
  ], { total: 0, active: 0, done: 0, paused: 0 }],
  ['missing and false archived flags are included', [
    { status: 'active' },
    { status: 'active', archived: false },
    { status: 'done' },
    { status: 'done', archived: false },
  ], { total: 4, active: 2, done: 2, paused: 0 }],
];

for (const [name, items, expected] of cases) {
  test(name, () => {
    const before = structuredClone(items);
    for (const item of items) Object.freeze(item);
    Object.freeze(items);

    const result = summarizeTodos(items);

    assert.deepStrictEqual(result, expected);
    assert.equal(result.total, result.active + result.done + result.paused);
    assert.deepStrictEqual(items, before);
  });
}

test('each call returns an independent summary', () => {
  const first = summarizeTodos([{ status: 'active' }]);
  first.active = 99;
  assert.deepStrictEqual(summarizeTodos([{ status: 'active' }]), {
    total: 1, active: 1, done: 0, paused: 0,
  });
});

for (const [name, items, expected] of [
  ['all paused', [{ status: 'paused' }, { status: 'paused' }], { total: 2, active: 0, done: 0, paused: 2 }],
  ['all three states', [{ status: 'active' }, { status: 'done' }, { status: 'paused' }], { total: 3, active: 1, done: 1, paused: 1 }],
  ['archived paused and unknown are skipped', [{ status: 'paused', archived: true }, { status: 'unknown', archived: true }, { status: 'paused', archived: false }], { total: 1, active: 0, done: 0, paused: 1 }],
]) {
  test(name, () => {
    const before = structuredClone(items);
    items.forEach(Object.freeze);
    Object.freeze(items);
    const result = summarizeTodos(items);
    assert.deepStrictEqual(result, expected);
    assert.equal(result.total, result.active + result.done + result.paused);
    assert.deepStrictEqual(items, before);
  });
}

for (const status of ['unknown', 'backlog', '', 'total', '__proto__', 'constructor', 'toString', undefined, null, 0, Symbol('paused')]) {
  test('reject invalid status: ' + String(status), () => {
    const items = Object.freeze([Object.freeze({ status: 'active' }), Object.freeze({ status })]);
    assert.throws(() => summarizeTodos(items), { name: 'Error', message: 'Unknown todo status: ' + String(status) });
    assert.equal(items[1].status, status);
  });
}

for (const item of [null, undefined]) {
  test('reject invalid entry: ' + String(item), () => {
    assert.throws(() => summarizeTodos([{ status: 'active' }, item]), {
      name: 'Error',
      message: 'Unknown todo status: undefined',
    });
  });
}
