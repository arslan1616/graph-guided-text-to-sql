import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createAssistant } from './assistant.mjs';

const assistant = createAssistant();
const db = new DatabaseSync(':memory:');
try {
  db.exec(readFileSync(new URL('./examples/bookstore.sql', import.meta.url), 'utf8'));
  db.exec('PRAGMA query_only = ON');
  const cases = [
    ['sipariş', 'orders', { Fiction: 2, Science: 2 }],
    ['müşteri', 'customers', { Fiction: 1, Science: 2 }]
  ];
  const comparison = [];
  for (const [term, metric, expected] of cases) {
    const result = assistant.ask(`Kategori bazında kaç ${term} var?`);
    const baseline = result.sql.replace(`COUNT(DISTINCT ${metric}.id)`, 'COUNT(*)');
    assert.notEqual(baseline, result.sql);
    const counts = db.prepare(baseline).all();
    assert.deepEqual(result.rows.map(row => row.label), Object.keys(expected));
    for (const { label, value } of result.rows) {
      const joinedRows = counts.find(row => row.label === label).value;
      assert.equal(value, expected[label]);
      comparison.push({ category: label, metric, joinedRows, planner: value, expected: expected[label] });
    }
  }
  console.table(comparison);
} finally {
  db.close();
  assistant.close();
}
