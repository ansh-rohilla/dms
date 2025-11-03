-- Sample Data for Smart Logistics Management System

-- 1. Add Suppliers
INSERT INTO Supplier (SupplierName, City, ContactNo) VALUES
('Global Tech Supplies', 'New York', '+1-555-0101'),
('Oceanic Imports', 'Los Angeles', '+1-555-0102'),
('Mountain View Electronics', 'San Francisco', '+1-555-0103'),
('Midwest Components', 'Chicago', '+1-555-0104'),
('Southern Logistics', 'Houston', '+1-555-0105');

-- 2. Add Items
INSERT INTO Item (ItemName, Category, Price, Quantity, ReorderLevel, SupplierID) VALUES
('Laptop', 'Electronics', 999.99, 50, 10, 1),
('Smartphone', 'Electronics', 699.99, 100, 20, 1),
('Tablet', 'Electronics', 349.99, 75, 15, 2),
('Monitor', 'Electronics', 199.99, 30, 5, 3),
('Keyboard', 'Accessories', 49.99, 150, 25, 4),
('Mouse', 'Accessories', 24.99, 200, 30, 4),
('Laptop Bag', 'Accessories', 39.99, 80, 15, 5);

-- 3. Add Customers
INSERT INTO Customer (CustomerName, City, Email) VALUES
('Tech Solutions Inc.', 'New York', 'sales@techsolutions.com'),
('Digital World', 'Los Angeles', 'orders@digitalworld.com'),
('Office Plus', 'Chicago', 'purchasing@officeplus.com'),
('Gadget Hub', 'Houston', 'orders@gadgethub.com'),
('Future Tech', 'Miami', 'info@futuretech.com');

-- 4. Add Warehouses
INSERT INTO Warehouse (WarehouseName, City) VALUES
('East Coast Hub', 'New York'),
('West Coast Hub', 'Los Angeles'),
('Central Warehouse', 'Chicago'),
('Southern Hub', 'Dallas');

-- 5. Add Inventory to Warehouses
INSERT INTO Inventory (WarehouseID, ItemID, StockCount) VALUES
(1, 1, 20), (1, 2, 30), (1, 3, 15), (1, 4, 10), (1, 5, 50), (1, 6, 75), (1, 7, 20),
(2, 1, 15), (2, 2, 40), (2, 3, 20), (2, 4, 5), (2, 5, 40), (2, 6, 60), (2, 7, 15),
(3, 1, 10), (3, 2, 20), (3, 3, 25), (3, 4, 10), (3, 5, 40), (3, 6, 40), (3, 7, 30),
(4, 1, 5), (4, 2, 10), (4, 3, 15), (4, 4, 5), (4, 5, 20), (4, 6, 25), (4, 7, 15);

-- 6. Add some orders
INSERT INTO Orders (CustomerID, OrderDate, Status) VALUES
(1, '2025-10-15 10:30:00', 'Completed'),
(2, '2025-10-16 14:45:00', 'Processing'),
(3, '2025-10-17 09:15:00', 'Shipped'),
(4, '2025-10-18 11:20:00', 'Pending'),
(5, '2025-10-18 16:30:00', 'Processing');

-- 7. Add order details
INSERT INTO OrderDetails (OrderID, ItemID, Quantity, UnitPrice) VALUES
(1, 1, 2, 999.99), (1, 3, 1, 349.99), (1, 5, 2, 49.99),
(2, 2, 5, 699.99), (2, 6, 5, 24.99),
(3, 4, 3, 199.99), (3, 7, 2, 39.99),
(4, 1, 1, 999.99), (4, 2, 1, 699.99), (4, 3, 1, 349.99),
(5, 5, 10, 49.99), (5, 6, 10, 24.99), (5, 7, 5, 39.99);

-- 8. Add shipments
INSERT INTO Shipment (OrderID, DispatchDate, DeliveryDate, Status) VALUES
(1, '2025-10-15 15:00:00', '2025-10-17 10:30:00', 'Delivered'),
(2, '2025-10-16 16:30:00', NULL, 'In Transit'),
(3, '2025-10-17 10:00:00', NULL, 'In Transit'),
(4, NULL, NULL, 'Processing'),
(5, '2025-10-18 17:00:00', NULL, 'In Transit');

-- Update order statuses based on shipment status
UPDATE Orders o
JOIN Shipment s ON o.OrderID = s.OrderID
SET o.Status = 'Shipped'
WHERE s.Status = 'In Transit';

UPDATE Orders o
JOIN Shipment s ON o.OrderID = s.OrderID
SET o.Status = 'Completed'
WHERE s.Status = 'Delivered';
