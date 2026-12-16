import test from 'node:test';
import assert from 'node:assert/strict';
import { createAssistant, shortestPath } from '../assistant.mjs';

const assistant = createAssistant();
test.after(() => assistant.close());

const totals = [
  ['Kaç sipariş var?', 3],
  ['Kaç müşteri var?', 3],
  ['Kaç kitap satıldı?', 7],
  ['Ciro ne kadar?', 1050]
];
for (const [question, value] of totals) {
  test(question, () => {
    const result = assistant.ask(question);
    assert.deepEqual(result.rows, [{ value }]);
    assert.equal(result.path.length, 1);
  });
}

const grouped = [
  ['ŞEHİR BAZINDA KAÇ SİPARİŞ VAR?', { Ankara: 1, Bursa: 2 }],
  ['Şehir bazında kaç müşteri var?', { Ankara: 1, Bursa: 1, İzmir: 1 }],
  ['Şehir bazında kaç kitap satıldı?', { Ankara: 2, Bursa: 5 }],
  ['Şehir bazında ciro ne kadar?', { Ankara: 400, Bursa: 650 }],
  ['Kategori bazında kaç sipariş var?', { Fiction: 2, Science: 2 }],
  ['Kategori bazında kaç müşteri var?', { Fiction: 1, Science: 2 }],
  ['Kategori bazında kaç kitap satıldı?', { Fiction: 4, Science: 3 }],
  ['Kategori bazında ciro ne kadar?', { Fiction: 450, Science: 600 }]
];
for (const [question, expected] of grouped) {
  test(question, () => {
    const result = assistant.ask(question);
    assert.deepEqual(result.rows, Object.entries(expected).map(([label, value]) => ({ label, value })));
  });
}

for (const question of ['Kaç tane?', 'Geçen ay kaç sipariş var?', 'Siparişleri sil', 'Kaç sipariş var?; SELECT 1']) {
  test(`Clarify: ${question}`, () => {
    assert.deepEqual(assistant.ask(question), { status: 'clarify' });
  });
}

test('A category-to-customer question needs all three relationships', () => {
  assert.deepEqual(assistant.ask('Kategori bazında kaç müşteri var?').path,
    ['customers', 'orders', 'items', 'books']);
});
test('A shorter path wins even when a longer branch is listed first', () => {
  const graph = new Map([['a', [{ table: 'b' }, { table: 'c' }]],
    ['b', [{ table: 'a' }, { table: 'c' }]], ['c', []]]);
  assert.deepEqual(shortestPath(graph, 'a', 'c'), [{ table: 'c' }]);
});
test('Disconnected tables do not produce a cross join', () => {
  assert.throws(() => shortestPath(new Map([['a', []], ['b', []]]), 'a', 'b'), /No join path/);
});
