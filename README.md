# Graph-guided Text-to-SQL

I built a rule-based Turkish query planner that turns a question into read-only SQL. The main challenge was getting the **right count** when a query spans several tables.

**Node.js 24+ · SQLite · No API keys or external packages**

```sh
node demo.mjs "Kategori bazında kaç sipariş var?"
npm test
node compare.mjs
```

## What I improved

**“Kategori bazında kaç sipariş var?”** — How many orders are there per category?

One order contains two different Fiction books. A simple row count after the join gives **3 Fiction orders**. Counting distinct order IDs gives the correct answer: **2**.

![Turkish question to SQL: parse the metric, find a join path with BFS, then count distinct orders. The example corrects a count of three to two.](assets/join-path.svg)

## Algorithms and their impact

| Technique | What changed in the bookstore example |
| --- | --- |
| **Turkish intent parsing** | The parser recognizes `ŞEHİR BAZINDA` and `şehir bazında` as the same grouping request. It stops on unsupported filters such as “last month” instead of silently returning an all-time total. |
| **Schema linking** | `sipariş` maps to order IDs, while `kitap satıldı` maps to item quantities. The same purchases yield **3 orders** or **7 books sold**, depending on the question. |
| **Foreign-key graph** | Reading relationships from SQLite lets the planner traverse links in either direction. It can start from a customer and reach the books they bought without a hand-written route. |
| **Breadth-first search (BFS)** | A customer total uses **no joins**, so customers without orders remain in the count. Grouping customers by category adds the required path: `customers → orders → items → books`. |
| **Distinct aggregation** | The Fiction rows contain order IDs `101, 101, 102`. Counting unique IDs prevents the second book in order `101` from inflating the order count. |
| **Constrained SQL generation** | The planner emits SQL from fixed expressions. A request to delete orders produces no SQL, and the database connection is set to query-only mode. |

Try `Kaç müşteri var?`, `Kaç kitap satıldı?`, or `Ciro ne kadar?`. Prefix a question with `Şehir bazında` or `Kategori bazında` to group the result.

## Reproduce the example

Run [the comparison](compare.mjs) to see how `COUNT(*)` and `COUNT(DISTINCT …)` differ with identical joins. The [regression tests](tests/assistant.test.mjs) use the same [synthetic bookstore](examples/bookstore.sql) to check query results, join paths, and unsupported requests.

[Algorithm](assistant.mjs) · [Evaluation notes](docs/evaluation.md) · [Engineering portfolio](https://github.com/arslan1616/ai-engineering-portfolio)
