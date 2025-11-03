import express from 'express';
const router = express.Router();
import { pool } from '../config/db.js';

// Get all inventory items
router.get('/', async (req, res) => {
    try {
        const [items] = await pool.query(`
            SELECT i.*, s.SupplierName, w.WarehouseName 
            FROM Item i
            LEFT JOIN Supplier s ON i.SupplierID = s.SupplierID
            LEFT JOIN Inventory inv ON i.ItemID = inv.ItemID
            LEFT JOIN Warehouse w ON inv.WarehouseID = w.WarehouseID
            ORDER BY i.ItemName
        `);
        
        const [warehouses] = await pool.query('SELECT * FROM Warehouse');
        
        res.render('inventory/index', { 
            title: 'Inventory Management',
            items,
            warehouses,
            active: 'inventory'
        });
    } catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).render('error', { 
            message: 'Error loading inventory',
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }
});

// Get low stock items
router.get('/low-stock', async (req, res) => {
    try {
        const [items] = await pool.query(`
            SELECT i.*, s.SupplierName, s.ContactNo,
                   (i.ReorderLevel - i.Quantity) as Needed
            FROM Item i
            LEFT JOIN Supplier s ON i.SupplierID = s.SupplierID
            WHERE i.Quantity < i.ReorderLevel
            ORDER BY (i.ReorderLevel - i.Quantity) DESC
        `);
        
        res.render('inventory/low-stock', { 
            title: 'Low Stock Items',
            items,
            active: 'inventory'
        });
    } catch (error) {
        console.error('Error fetching low stock items:', error);
        res.status(500).render('error', { 
            message: 'Error loading low stock items',
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }
});

// Update inventory
router.post('/update', async (req, res) => {
    const { itemId, warehouseId, adjustment, notes } = req.body;
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();

        // Update item quantity
        await connection.query(
            'UPDATE Item SET Quantity = Quantity + ? WHERE ItemID = ?',
            [adjustment, itemId]
        );

        // Update inventory
        await connection.query(`
            INSERT INTO Inventory (WarehouseID, ItemID, StockCount)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
            StockCount = StockCount + ?
        `, [warehouseId, itemId, adjustment, adjustment]);

        // Log the change
        await connection.query(`
            INSERT INTO StockLog (ItemID, OldQty, NewQty, ChangeReason)
            SELECT 
                ?,
                Quantity - ?,
                Quantity,
                ?
            FROM Item 
            WHERE ItemID = ?
        `, [itemId, adjustment, notes || 'Manual adjustment', itemId]);

        await connection.commit();
        req.flash('success_msg', 'Inventory updated successfully');
    } catch (error) {
        await connection.rollback();
        console.error('Error updating inventory:', error);
        req.flash('error_msg', 'Failed to update inventory');
    } finally {
        connection.release();
        res.redirect('/inventory');
    }
});

export default router;
