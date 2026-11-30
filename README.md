# contribbot-test

## summarizeTodos(items)

Counts non-archived todos and returns a fresh object with `total`, `active`, `done`, and `paused` counters (including zero values).

- Accepts exactly `active`, `done`, and `paused` statuses.
- Skips entries with `archived === true` **before** status validation, including archived entries with unknown statuses.
- Other non-archived statuses (including missing status) throw `Error: Unknown todo status: <value>`.
- `total === active + done + paused`; input arrays and entries are not mutated.

```js
summarizeTodos([{ status: 'active' }, { status: 'paused' }]);
// { total: 2, active: 1, done: 0, paused: 1 }
```

Run tests with Node.js:

```sh
node --test summarizeTodos.test.mjs
```
