// routes/customers.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Customer');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Customer WHERE CustomerID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

router.post('/', async (req, res) => {
  const { CustomerName, City, Email } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO Customer (CustomerName, City, Email) VALUES (?, ?, ?)', [CustomerName, City, Email]);
    res.json({ message: 'Customer added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { CustomerName, City, Email } = req.body;
  try {
    await pool.query('UPDATE Customer SET CustomerName = ?, City = ?, Email = ? WHERE CustomerID = ?', [CustomerName, City, Email, req.params.id]);
    res.json({ message: 'Customer updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Customer WHERE CustomerID = ?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
