// routes/suppliers.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Supplier');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Supplier WHERE SupplierID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

router.post('/', async (req, res) => {
  const { SupplierName, City, ContactNo } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO Supplier (SupplierName, City, ContactNo) VALUES (?, ?, ?)', [SupplierName, City, ContactNo]);
    res.json({ message: 'Supplier added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { SupplierName, City, ContactNo } = req.body;
  try {
    await pool.query('UPDATE Supplier SET SupplierName = ?, City = ?, ContactNo = ? WHERE SupplierID = ?', [SupplierName, City, ContactNo, req.params.id]);
    res.json({ message: 'Supplier updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Supplier WHERE SupplierID = ?', [req.params.id]);
    res.json({ message: 'Supplier deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
