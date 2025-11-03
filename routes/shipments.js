// routes/shipments.js
import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

router.post('/:orderId/dispatch', async (req, res) => {
  const orderId = req.params.orderId;
  try {
    const [result] = await pool.query('INSERT INTO Shipment (OrderID, DispatchDate, Status) VALUES (?, NOW(), ?)', [orderId, 'Dispatched']);
    await pool.query('UPDATE Orders SET Status = ? WHERE OrderID = ?', ['Dispatched', orderId]);
    res.json({ message: 'Shipment created', shipmentId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:shipmentId/deliver', async (req, res) => {
  const shipmentId = req.params.shipmentId;
  try {
    await pool.query('UPDATE Shipment SET DeliveryDate = NOW(), Status = ? WHERE ShipmentID = ?', ['Delivered', shipmentId]);
    // set related order to Delivered
    const [rows] = await pool.query('SELECT OrderID FROM Shipment WHERE ShipmentID = ?', [shipmentId]);
    if (rows.length > 0) {
      await pool.query('UPDATE Orders SET Status = ? WHERE OrderID = ?', ['Delivered', rows[0].OrderID]);
    }
    res.json({ message: 'Shipment delivered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
