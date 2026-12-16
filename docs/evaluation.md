# Evaluation notes

Run `npm test` with Node.js 24 or later. The suite builds a fresh database in memory using the sample bookstore.

| Metric | Overall | Fiction | Science |
| --- | ---: | ---: | ---: |
| Distinct orders | 3 | 2 | 2 |
| Distinct customers | 3 | 1 | 2 |
| Books sold | 7 | 4 | 3 |
| Revenue in whole currency units | 1,050 | 450 | 600 |

The third customer has placed no orders. That customer belongs in the overall customer count but not in either purchase category. The tests also check city-level answers and Turkish capitalization.

**Design trade-off:** A shortest path is useful for this small schema because each pair of tables has a single simple path. In a larger schema, equally short paths could mean different things. The planner would need more context to choose between them.

**Limit:** The fixture contains no dates. A request such as “Geçen ay kaç sipariş var?” is rejected rather than answered with an all-time total.
