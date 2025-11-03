# Smart Logistics Management System

Full-stack app showcasing MySQL schema design (constraints, triggers, views, stored procedures) and Express APIs with a Tailwind-based frontend.

## Stack
- Backend: Node.js, Express.js, mysql2, dotenv, cors
- Frontend: HTML5, Tailwind CSS (CDN), vanilla JS (fetch)
- Database: MySQL 8+

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Import database schema into MySQL:
   ```bash
   # In MySQL client
   SOURCE db/schema.sql;
   ```
3. Create `.env` in project root:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=yourpassword
   DB_NAME=logistics_db
   PORT=5000
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Open the site:
   - http://localhost:5000/

## APIs
- /api/items: CRUD
- /api/suppliers: CRUD
- /api/customers: CRUD
- /api/orders: Transactional creation (calls `ReduceStock`) and list
- /api/shipments: Dispatch and deliver
- /api/reports: Low stock view and summaries

## DBMS Extras
- Trigger `trg_item_quantity_update` logs quantity deltas to `StockLog`.
- Stored procedure `ReduceStock` demonstrates ACID transactions and rollback on insufficient stock.
- View `LowStockView` lists items with stock below reorder level.

## About (DBMS Units 1–5)
- Unit 1: ER schema → tables with PK/FK and constraints
- Unit 2: SQL queries and joins in APIs and reports
- Unit 3: Views (`LowStockView`) and indexing (PK/FK)
- Unit 4: Stored procedures (`ReduceStock`), triggers (`trg_item_quantity_update`)
- Unit 5: Transactions and rollback in orders flow


