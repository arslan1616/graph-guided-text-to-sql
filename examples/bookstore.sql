CREATE TABLE customers (id INTEGER PRIMARY KEY, city TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id));
CREATE TABLE books (id INTEGER PRIMARY KEY, category TEXT NOT NULL);
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0)
);

INSERT INTO customers VALUES (1, 'Bursa'), (2, 'Ankara'), (3, 'İzmir');
INSERT INTO orders VALUES (101, 1), (102, 1), (103, 2);
INSERT INTO books VALUES (11, 'Fiction'), (12, 'Fiction'), (13, 'Science');
INSERT INTO items VALUES
  (1, 101, 11, 2, 100),
  (2, 101, 12, 1, 150),
  (3, 101, 13, 1, 200),
  (4, 102, 11, 1, 100),
  (5, 103, 13, 2, 200);
