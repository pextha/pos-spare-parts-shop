# Database Schema — Spare Parts POS System

> **Database:** MySQL (primary) · SQLite (local backup mirror)  
> **Charset:** utf8mb4  
> **Engine:** InnoDB  
> **Currency:** LKR — all monetary fields are `DECIMAL(12,2)`

---

## Tables Overview

| # | Table | Description |
|---|-------|-------------|
| 1 | `users` | Cashiers, storekeepers and admin accounts |
| 2 | `categories` | Product groupings (Brakes, Engine, Filters…) |
| 3 | `suppliers` | Supplier contact details |
| 4 | `products` | Full parts inventory |
| 5 | `sales` | Each invoice/bill raised at the counter |
| 6 | `sale_items` | Individual line items within a sale |
| 7 | `stock_in` | Stock receiving records (goods in) |

---

## 1. users

Stores all system user accounts. The `role` field controls what each user can access in the application.

```sql
CREATE TABLE users (
  id            VARCHAR(36)     PRIMARY KEY,
  name          VARCHAR(100)    NOT NULL,
  username      VARCHAR(60)     NOT NULL UNIQUE,
  password_hash VARCHAR(255)    NOT NULL,
  role          ENUM('admin', 'cashier', 'storekeeper') NOT NULL DEFAULT 'cashier',
  is_active     TINYINT(1)      NOT NULL DEFAULT 1,
  created_at    TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR(36) | Primary key (UUID) |
| `name` | VARCHAR(100) | Full display name |
| `username` | VARCHAR(60) | Login username, must be unique |
| `password_hash` | VARCHAR(255) | bcrypt hashed password |
| `role` | ENUM | `admin` · `cashier` · `storekeeper` |
| `is_active` | TINYINT(1) | 1 = active, 0 = disabled |
| `created_at` | TIMESTAMP | Account creation time |

---

## 2. categories

Simple flat list of product categories. Can be extended to a parent/child hierarchy later if needed.

```sql
CREATE TABLE categories (
  id         INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)   NOT NULL UNIQUE,
  created_at TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `name` | VARCHAR(100) | Category name e.g. "Brake Parts", "Filters" |
| `created_at` | TIMESTAMP | Record creation time |

### Seed data (suggested)

```sql
INSERT INTO categories (name) VALUES
  ('Engine Parts'),
  ('Brake Parts'),
  ('Filters'),
  ('Electrical'),
  ('Suspension'),
  ('Body Parts'),
  ('Transmission'),
  ('Cooling System'),
  ('Exhaust'),
  ('Accessories');
```

---

## 3. suppliers

Stores supplier details. Referenced from `stock_in` when recording stock arrivals.

```sql
CREATE TABLE suppliers (
  id             INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(150)   NOT NULL,
  contact_person VARCHAR(120),
  phone          VARCHAR(20),
  email          VARCHAR(150),
  address        TEXT,
  is_active      TINYINT(1)     NOT NULL DEFAULT 1,
  created_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `name` | VARCHAR(150) | Supplier / company name |
| `contact_person` | VARCHAR(120) | Representative name |
| `phone` | VARCHAR(20) | Contact phone number |
| `email` | VARCHAR(150) | Contact email |
| `address` | TEXT | Full address |
| `is_active` | TINYINT(1) | 1 = active, 0 = disabled |
| `created_at` | TIMESTAMP | Record creation time |

---

## 4. products

The core inventory table. Each row is a unique spare part. Stock level (`stock_qty`) is updated automatically when a sale is made or stock is received.

```sql
CREATE TABLE products (
  id            INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  category_id   INT UNSIGNED   DEFAULT NULL,
  part_number   VARCHAR(80)    NOT NULL UNIQUE,
  name          VARCHAR(200)   NOT NULL,
  cost_price    DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  selling_price DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  stock_qty     INT            NOT NULL DEFAULT 0,
  reorder_level INT            NOT NULL DEFAULT 5,
  barcode       VARCHAR(100)   UNIQUE,
  image_url     VARCHAR(500),
  is_active     TINYINT(1)     NOT NULL DEFAULT 1,
  created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_part_number (part_number),
  INDEX idx_barcode (barcode),
  FULLTEXT INDEX idx_search (name, part_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `category_id` | INT UNSIGNED FK | Links to `categories.id`, nullable |
| `part_number` | VARCHAR(80) | Unique part/SKU number |
| `name` | VARCHAR(200) | Product display name |
| `cost_price` | DECIMAL(12,2) | Purchase cost in LKR |
| `selling_price` | DECIMAL(12,2) | Retail selling price in LKR |
| `stock_qty` | INT | Current stock quantity on hand |
| `reorder_level` | INT | Alert threshold for low stock |
| `barcode` | VARCHAR(100) | Barcode for scanner lookup, nullable |
| `image_url` | VARCHAR(500) | AWS S3 object URL, nullable |
| `is_active` | TINYINT(1) | 1 = listed, 0 = delisted |
| `created_at` | TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | Last modification time |

### Notes

- `stock_qty` must only be modified through application logic (sale or stock_in), never directly via raw SQL in production.
- `image_url` stores the full S3 URL returned after upload.
- The `FULLTEXT` index on `name` and `part_number` enables fast keyword search from the POS search bar.

---

## 5. sales

One row per invoice. A sale always belongs to a cashier (`user_id`). No customer link — this is a walk-in counter POS.

```sql
CREATE TABLE sales (
  id             INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED   NOT NULL,
  invoice_no     VARCHAR(30)    NOT NULL UNIQUE,
  total          DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  paid           DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  change_amt     DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  payment_method ENUM('cash', 'card') NOT NULL DEFAULT 'cash',
  note           TEXT,
  sale_date      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_sale_date (sale_date),
  INDEX idx_invoice_no (invoice_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `user_id` | INT UNSIGNED FK | Cashier who processed the sale |
| `invoice_no` | VARCHAR(30) | Human-readable invoice number e.g. `INV-2024-00001` |
| `total` | DECIMAL(12,2) | Total bill amount in LKR |
| `paid` | DECIMAL(12,2) | Amount tendered by customer |
| `change_amt` | DECIMAL(12,2) | Change returned (`paid - total`) |
| `payment_method` | ENUM | `cash` · `card` |
| `note` | TEXT | Optional cashier note |
| `sale_date` | TIMESTAMP | Date and time of sale |

### Invoice number format

Generate in application layer: `INV-YYYY-NNNNN`  
Example: `INV-2024-00001`

```js
// Node.js example
const invoiceNo = `INV-${year}-${String(lastId + 1).padStart(5, '0')}`;
```

---

## 6. sale_items

Each row is one product line on an invoice. Deletes cascade when the parent sale is deleted.

```sql
CREATE TABLE sale_items (
  id          INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  sale_id     INT UNSIGNED   NOT NULL,
  product_id  INT UNSIGNED   NOT NULL,
  qty         INT            NOT NULL,
  unit_price  DECIMAL(12,2)  NOT NULL,
  line_total  DECIMAL(12,2)  NOT NULL,
  FOREIGN KEY (sale_id)    REFERENCES sales(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `sale_id` | INT UNSIGNED FK | Parent sale |
| `product_id` | INT UNSIGNED FK | Product sold |
| `qty` | INT | Quantity sold |
| `unit_price` | DECIMAL(12,2) | Price at time of sale (snapshot) |
| `line_total` | DECIMAL(12,2) | `qty × unit_price` |

### Notes

- `unit_price` is stored as a **snapshot** of the selling price at the time of the sale. This means historical invoices remain accurate even if the product price changes later.
- `line_total` is stored (not computed on the fly) for fast report queries.

---

## 7. stock_in

Records every stock arrival. When a row is inserted, the application must increment `products.stock_qty` by `qty` in the same transaction.

```sql
CREATE TABLE stock_in (
  id            INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  product_id    INT UNSIGNED   NOT NULL,
  supplier_id   INT UNSIGNED   DEFAULT NULL,
  user_id       INT UNSIGNED   NOT NULL,
  qty           INT            NOT NULL,
  unit_cost     DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  note          TEXT,
  created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id)  REFERENCES products(id),
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id)     REFERENCES users(id),
  INDEX idx_product (product_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Columns

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key |
| `product_id` | INT UNSIGNED FK | Product being restocked |
| `supplier_id` | INT UNSIGNED FK | Supplier — nullable (walk-in purchase) |
| `user_id` | INT UNSIGNED FK | Staff member who recorded the entry |
| `qty` | INT | Quantity received |
| `unit_cost` | DECIMAL(12,2) | Cost per unit in LKR |
| `note` | TEXT | Optional reference (bill no., batch no.) |
| `created_at` | TIMESTAMP | Date and time stock was received |

---

## Entity Relationships

```
users ──────────────< sales
users ──────────────< stock_in
categories ─────────< products
products ───────────< sale_items
sales ──────────────< sale_items
products ───────────< stock_in
suppliers ──────────< stock_in
```

---

## Application-layer rules

These rules must be enforced in the Node.js service layer, not just the DB schema:

1. **Sale transaction** — inserting into `sales` + `sale_items` + decrementing `products.stock_qty` must all happen inside a single `BEGIN / COMMIT` transaction.

2. **Stock in transaction** — inserting into `stock_in` + incrementing `products.stock_qty` must happen inside a single transaction.

3. **Low stock alert** — after every sale, check if `products.stock_qty <= products.reorder_level` and notify the admin.

4. **Invoice number** — generated in the application before insert to avoid gaps from failed transactions. Use format `INV-YYYY-NNNNN`.

5. **Price snapshot** — always write `sale_items.unit_price` from the current `products.selling_price` at the time of the sale, never recalculate from the product table later.

---

## SQLite mirror tables (for local backup)

For the offline SQLite backup, mirror these 4 tables only. SQLite does not support ENUMs — replace with `TEXT`.

```sql
-- SQLite versions (simplified types)
CREATE TABLE users      ( id INTEGER PRIMARY KEY, name TEXT, username TEXT UNIQUE, password_hash TEXT, role TEXT DEFAULT 'cashier', is_active INTEGER DEFAULT 1, created_at TEXT );
CREATE TABLE products   ( id INTEGER PRIMARY KEY, category_id INTEGER, part_number TEXT UNIQUE, name TEXT, cost_price REAL DEFAULT 0, selling_price REAL DEFAULT 0, stock_qty INTEGER DEFAULT 0, reorder_level INTEGER DEFAULT 5, barcode TEXT, image_url TEXT, is_active INTEGER DEFAULT 1, created_at TEXT, updated_at TEXT );
CREATE TABLE sales      ( id INTEGER PRIMARY KEY, user_id INTEGER, invoice_no TEXT UNIQUE, total REAL, paid REAL, change_amt REAL, payment_method TEXT, note TEXT, sale_date TEXT );
CREATE TABLE sale_items ( id INTEGER PRIMARY KEY, sale_id INTEGER, product_id INTEGER, qty INTEGER, unit_price REAL, line_total REAL );
```

---

## Changelog

| Version | Date | Change |
|---------|------|--------|
| v1.0 | 2024-01 | Initial schema — 7 tables |