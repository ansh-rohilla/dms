// routes/reports.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

// Low stock view passthrough
router.get('/low-stock', async (req, res) => {
	try {
		const [rows] = await pool.query('SELECT * FROM LowStockView');
		res.json(rows);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Supplier summary: items count per supplier
router.get('/suppliers', async (req, res) => {
	try {
		const [rows] = await pool.query(`
			SELECT s.SupplierID, s.SupplierName, s.City, COUNT(i.ItemID) AS NumItems
			FROM Supplier s LEFT JOIN Item i ON s.SupplierID = i.SupplierID
			GROUP BY s.SupplierID
			ORDER BY s.SupplierName
		`);
		res.json(rows);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Customer orders summary
router.get('/customers', async (req, res) => {
	try {
		const [rows] = await pool.query(`
			SELECT c.CustomerID, c.CustomerName, COUNT(o.OrderID) AS NumOrders
			FROM Customer c LEFT JOIN Orders o ON c.CustomerID = o.CustomerID
			GROUP BY c.CustomerID
			ORDER BY NumOrders DESC
		`);
		res.json(rows);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
