import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const metrics = {
  sipariş: ['orders', 'COUNT(DISTINCT orders.id)'],
  müşteri: ['customers', 'COUNT(DISTINCT customers.id)'],
  kitap: ['items', 'SUM(items.quantity)'],
  ciro: ['items', 'SUM(items.quantity * items.unit_price)']
};
const groups = {
  şehir: ['customers', 'customers.city'],
  kategori: ['books', 'books.category']
};

function parse(question) {
  const text = question.normalize('NFC').toLocaleLowerCase('tr-TR')
    .replace(/[?？]$/, '').replace(/\s+/g, ' ').trim();
  // Only the supported grammar can select a metric and grouping.
  const match = /^(?:(şehir|kategori) bazında )?(?:kaç (sipariş|müşteri) var|kaç (kitap) satıldı|(ciro) ne kadar)$/.exec(text);
  if (!match) return null;
  return { group: match[1], metric: match[2] ?? match[3] ?? match[4] };
}

function schemaGraph(db) {
  const graph = new Map();
  for (const table of ['customers', 'orders', 'books', 'items']) graph.set(table, []);
  for (const [table, edges] of graph) {
    for (const fk of db.prepare('SELECT * FROM pragma_foreign_key_list(?)').all(table)) {
      const on = `${table}.${fk.from} = ${fk.table}.${fk.to}`;
      edges.push({ table: fk.table, on });
      graph.get(fk.table).push({ table, on });
    }
  }
  return graph;
}

export function shortestPath(graph, start, end) {
  const queue = [{ table: start, path: [] }];
  const seen = new Set([start]);
  for (const { table, path } of queue) {
    if (table === end) return path;
    for (const edge of graph.get(table)) {
      if (seen.has(edge.table)) continue;
      seen.add(edge.table);
      queue.push({ table: edge.table, path: [...path, edge] });
    }
  }
  throw new Error('No join path exists.');
}

export function createAssistant() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./examples/bookstore.sql', import.meta.url), 'utf8'));
  const graph = schemaGraph(db);
  db.exec('PRAGMA query_only = ON');
  return {
    ask(question) {
      const intent = parse(question);
      if (!intent) return { status: 'clarify' };
      const [from, aggregate] = metrics[intent.metric];
      const [to, column] = groups[intent.group] ?? [from, null];
      const joins = shortestPath(graph, from, to);
      const sql = [
        `SELECT ${column ? `${column} AS label, ` : ''}${aggregate} AS value`,
        `FROM ${from}`,
        ...joins.map(edge => `JOIN ${edge.table} ON ${edge.on}`),
        ...(column ? [`GROUP BY ${column}`, 'ORDER BY label'] : []),
        'LIMIT 100'
      ].join('\n');
      const rows = db.prepare(sql).all().map(row => ({ ...row }));
      return { status: 'ok', path: [from, ...joins.map(edge => edge.table)], sql, rows };
    },
    close() { db.close(); }
  };
}
