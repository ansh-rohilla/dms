// routes/orders.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

/*
 Expected POST payload:
 {
   "CustomerID": 1,
   "items": [
     { "ItemID": 1, "Quantity": 2 },
     { "ItemID": 2, "Quantity": 1 }
   ]
 }
*/

// CREATE order (transaction-safe)
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { CustomerID, items } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ error: 'No items provided' });

    await conn.beginTransaction();

    // Insert order
    const [orderResult] = await conn.query('INSERT INTO Orders (CustomerID, OrderDate, Status) VALUES (?, NOW(), ?)', [CustomerID || null, 'Pending']);
    const orderId = orderResult.insertId;

    // Insert each order detail and reduce stock using stored proc ReduceStock (locks row)
    for (const it of items) {
      const [itemRows] = await conn.query('SELECT Price, Quantity FROM Item WHERE ItemID = ? FOR UPDATE', [it.ItemID]);
      if (itemRows.length === 0) throw new Error(`Item ${it.ItemID} not found`);
      const price = itemRows[0].Price;
      const curQty = itemRows[0].Quantity;
      if (curQty < it.Quantity) throw new Error(`Insufficient stock for item ${it.ItemID}`);

      await conn.query('INSERT INTO OrderDetails (OrderID, ItemID, Quantity, UnitPrice) VALUES (?, ?, ?, ?)', [orderId, it.ItemID, it.Quantity, price]);

      // Use stored procedure to reduce stock (keeps logic in DB)
      await conn.query('CALL ReduceStock(?, ?)', [it.ItemID, it.Quantity]);
    }

    // Create a shipment for the order
    await conn.query(`
      INSERT INTO Shipment (OrderID, Status, DispatchDate)
      VALUES (?, 'Processing', NULL)
    `, [orderId]);

    await conn.commit();
    res.json({ message: 'Order created', orderId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// GET all orders with items (join)
router.get('/', async (req, res) => {
  try {
    const [orders] = await pool.query(`SELECT o.OrderID, o.OrderDate, o.Status, c.CustomerName
                                       FROM Orders o LEFT JOIN Customer c ON o.CustomerID = c.CustomerID
                                       ORDER BY o.OrderDate DESC`);
    // fetch details for each order
    for (const o of orders) {
      const [details] = await pool.query(`SELECT od.ItemID, it.ItemName, od.Quantity, od.UnitPrice
                                          FROM OrderDetails od JOIN Item it ON od.ItemID = it.ItemID
                                          WHERE od.OrderID = ?`, [o.OrderID]);
      o.items = details;
    }
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
