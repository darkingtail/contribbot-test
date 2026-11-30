export function summarizeTodos(items) {
  const summary = { total: 0, active: 0, done: 0, paused: 0 };

  for (const item of items) {
    if (item == null) {
      throw new Error('Unknown todo status: undefined');
    }
    if (item.archived === true) continue;
    if (!['active', 'done', 'paused'].includes(item.status)) {
      throw new Error(`Unknown todo status: ${String(item.status)}`);
    }
    summary.total += 1;
    summary[item.status] += 1;
  }

  return summary;
}
