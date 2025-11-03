// routes/items.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

// GET all items
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Item');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// GET item by id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Item WHERE ItemID = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// GET low stock
router.get('/low', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM LowStockView');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// POST create item
router.post('/', async (req, res) => {
  const { ItemName, Category, Price, Quantity, ReorderLevel, SupplierID } = req.body;
  try {
    const [result] = await pool.query(
      `INSERT INTO Item (ItemName, Category, Price, Quantity, ReorderLevel, SupplierID)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [ItemName, Category, Price, Quantity, ReorderLevel, SupplierID || null]
    );
    res.json({ message: 'Item created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update quantity (admin)
router.put('/:id/quantity', async (req, res) => {
  const id = req.params.id;
  const { Quantity } = req.body;
  try {
    await pool.query('UPDATE Item SET Quantity = ? WHERE ItemID = ?', [Quantity, id]);
    res.json({ message: 'Quantity updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update item
router.put('/:id', async (req, res) => {
  const id = req.params.id;
  const { ItemName, Category, Price, Quantity, ReorderLevel, SupplierID } = req.body;
  try {
    await pool.query(
      `UPDATE Item SET ItemName = ?, Category = ?, Price = ?, Quantity = ?, ReorderLevel = ?, SupplierID = ?
       WHERE ItemID = ?`,
      [ItemName, Category, Price, Quantity, ReorderLevel, SupplierID || null, id]
    );
    res.json({ message: 'Item updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE item
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Item WHERE ItemID = ?', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
