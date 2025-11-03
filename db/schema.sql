-- Smart Logistics Management System Schema
-- Demonstrates SQL DDL, constraints, triggers, views, and transactions

DROP DATABASE IF EXISTS logistics_db;
CREATE DATABASE logistics_db;
USE logistics_db;

-- Tables
CREATE TABLE Supplier (
  SupplierID INT AUTO_INCREMENT PRIMARY KEY,
  SupplierName VARCHAR(100) NOT NULL,
  City VARCHAR(100),
  ContactNo VARCHAR(50)
);

CREATE TABLE Item (
  ItemID INT AUTO_INCREMENT PRIMARY KEY,
  ItemName VARCHAR(100) NOT NULL,
  Category VARCHAR(100),
  Price DECIMAL(10,2) NOT NULL DEFAULT 0,
  Quantity INT NOT NULL DEFAULT 0,
  ReorderLevel INT NOT NULL DEFAULT 0,
  SupplierID INT,
  CONSTRAINT fk_item_supplier FOREIGN KEY (SupplierID) REFERENCES Supplier(SupplierID) ON DELETE SET NULL
);

CREATE TABLE Customer (
  CustomerID INT AUTO_INCREMENT PRIMARY KEY,
  CustomerName VARCHAR(100) NOT NULL,
  City VARCHAR(100),
  Email VARCHAR(150)
);

CREATE TABLE Orders (
  OrderID INT AUTO_INCREMENT PRIMARY KEY,
  CustomerID INT,
  OrderDate DATETIME NOT NULL,
  Status VARCHAR(50) NOT NULL,
  CONSTRAINT fk_orders_customer FOREIGN KEY (CustomerID) REFERENCES Customer(CustomerID) ON DELETE SET NULL
);

CREATE TABLE OrderDetails (
  OrderID INT NOT NULL,
  ItemID INT NOT NULL,
  Quantity INT NOT NULL,
  UnitPrice DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (OrderID, ItemID),
  CONSTRAINT fk_od_order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE,
  CONSTRAINT fk_od_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE RESTRICT
);

CREATE TABLE Warehouse (
  WarehouseID INT AUTO_INCREMENT PRIMARY KEY,
  WarehouseName VARCHAR(100) NOT NULL,
  City VARCHAR(100)
);

CREATE TABLE Inventory (
  WarehouseID INT NOT NULL,
  ItemID INT NOT NULL,
  StockCount INT NOT NULL DEFAULT 0,
  PRIMARY KEY (WarehouseID, ItemID),
  CONSTRAINT fk_inv_wh FOREIGN KEY (WarehouseID) REFERENCES Warehouse(WarehouseID) ON DELETE CASCADE,
  CONSTRAINT fk_inv_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE CASCADE
);

CREATE TABLE StockLog (
  LogID INT AUTO_INCREMENT PRIMARY KEY,
  ItemID INT NOT NULL,
  ChangeAmount INT NOT NULL,
  ChangeDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Description VARCHAR(255),
  CONSTRAINT fk_log_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE CASCADE
);

CREATE TABLE Shipment (
  ShipmentID INT AUTO_INCREMENT PRIMARY KEY,
  OrderID INT NOT NULL,
  DispatchDate DATETIME,
  DeliveryDate DATETIME,
  Status VARCHAR(50) NOT NULL,
  CONSTRAINT fk_shipment_order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE
);

-- Trigger to log direct updates to Item.Quantity
DELIMITER $$
CREATE TRIGGER trg_item_quantity_update
BEFORE UPDATE ON Item
FOR EACH ROW
BEGIN
  IF NEW.Quantity <> OLD.Quantity THEN
    INSERT INTO StockLog (ItemID, ChangeAmount, Description)
    VALUES (OLD.ItemID, NEW.Quantity - OLD.Quantity, 'Quantity change via Item update');
  END IF;
END$$
DELIMITER ;

-- Stored procedure to reduce stock with transaction/ACID demo
DELIMITER $$
CREATE PROCEDURE ReduceStock(IN p_ItemID INT, IN p_Qty INT)
BEGIN
  DECLARE curQty INT;
  START TRANSACTION;
  SELECT Quantity INTO curQty FROM Item WHERE ItemID = p_ItemID FOR UPDATE;
  IF curQty IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item not found';
  END IF;
  IF curQty < p_Qty THEN
    ROLLBACK; -- ACID: rollback on constraint violation
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock';
  ELSE
    UPDATE Item SET Quantity = Quantity - p_Qty WHERE ItemID = p_ItemID;
    INSERT INTO StockLog (ItemID, ChangeAmount, Description)
    VALUES (p_ItemID, -p_Qty, 'ReduceStock procedure');
    COMMIT;
  END IF;
END$$
DELIMITER ;

-- View for low stock
CREATE OR REPLACE VIEW LowStockView AS
SELECT ItemID, ItemName, Category, Quantity, ReorderLevel
FROM Item
WHERE Quantity < ReorderLevel;

-- Sample data
INSERT INTO Supplier (SupplierName, City, ContactNo) VALUES
 ('Acme Supplies', 'Delhi', '9876543210'),
 ('Global Traders', 'Mumbai', '9988776655');

INSERT INTO Item (ItemName, Category, Price, Quantity, ReorderLevel, SupplierID) VALUES
 ('Widget A', 'General', 199.00, 50, 20, 1),
 ('Widget B', 'General', 299.00, 5, 15, 1),
 ('Gizmo C', 'Electronics', 999.00, 0, 5, 2);

INSERT INTO Customer (CustomerName, City, Email) VALUES
 ('Rahul Verma', 'Delhi', 'rahul@example.com'),
 ('Priya Singh', 'Mumbai', 'priya@example.com');

INSERT INTO Warehouse (WarehouseName, City) VALUES
 ('Main Warehouse', 'Delhi'),
 ('West Warehouse', 'Mumbai');

INSERT INTO Inventory (WarehouseID, ItemID, StockCount) VALUES
 (1, 1, 30), (1, 2, 5), (2, 1, 20);

-- db/schema.sql
-- Run in MySQL: source schema.sql
DROP DATABASE IF EXISTS logistics_db;
CREATE DATABASE logistics_db;
USE logistics_db;

-- Supplier table
CREATE TABLE Supplier (
  SupplierID INT AUTO_INCREMENT PRIMARY KEY,
  SupplierName VARCHAR(100) NOT NULL,
  City VARCHAR(50),
  ContactNo VARCHAR(20)
);

-- Item table
CREATE TABLE Item (
  ItemID INT AUTO_INCREMENT PRIMARY KEY,
  ItemName VARCHAR(150) NOT NULL,
  Category VARCHAR(80),
  Price DECIMAL(10,2) DEFAULT 0.00,
  Quantity INT NOT NULL DEFAULT 0 CHECK (Quantity >= 0),
  ReorderLevel INT NOT NULL DEFAULT 10,
  SupplierID INT,
  CONSTRAINT fk_item_supplier FOREIGN KEY (SupplierID) REFERENCES Supplier(SupplierID) ON DELETE SET NULL ON UPDATE CASCADE
);

-- Customer table
CREATE TABLE Customer (
  CustomerID INT AUTO_INCREMENT PRIMARY KEY,
  CustomerName VARCHAR(120) NOT NULL,
  City VARCHAR(50),
  Email VARCHAR(120)
);

-- Orders table
CREATE TABLE Orders (
  OrderID INT AUTO_INCREMENT PRIMARY KEY,
  CustomerID INT,
  OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  CONSTRAINT fk_orders_customer FOREIGN KEY (CustomerID) REFERENCES Customer(CustomerID) ON DELETE SET NULL ON UPDATE CASCADE
);

-- OrderDetails table (composite PK)
CREATE TABLE OrderDetails (
  OrderID INT,
  ItemID INT,
  Quantity INT NOT NULL CHECK (Quantity > 0),
  UnitPrice DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (OrderID, ItemID),
  CONSTRAINT fk_od_orders FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_od_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Shipment table
CREATE TABLE Shipment (
  ShipmentID INT AUTO_INCREMENT PRIMARY KEY,
  OrderID INT,
  DispatchDate DATETIME,
  DeliveryDate DATETIME,
  Status VARCHAR(20) DEFAULT 'Not Dispatched',
  CONSTRAINT fk_shipment_order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Inventory (per warehouse) - simple version
CREATE TABLE Warehouse (
  WarehouseID INT AUTO_INCREMENT PRIMARY KEY,
  WarehouseName VARCHAR(100),
  City VARCHAR(50)
);

CREATE TABLE Inventory (
  WarehouseID INT,
  ItemID INT,
  StockCount INT NOT NULL DEFAULT 0 CHECK (StockCount >= 0),
  PRIMARY KEY (WarehouseID, ItemID),
  CONSTRAINT fk_inv_wh FOREIGN KEY (WarehouseID) REFERENCES Warehouse(WarehouseID) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_inv_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- StockLog table to log changes to Item.Quantity
CREATE TABLE StockLog (
  LogID INT AUTO_INCREMENT PRIMARY KEY,
  ItemID INT,
  OldQty INT,
  NewQty INT,
  ChangeReason VARCHAR(255),
  LogDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_log_item FOREIGN KEY (ItemID) REFERENCES Item(ItemID) ON DELETE CASCADE
);

-- Views
CREATE VIEW LowStockView AS
SELECT ItemID, ItemName, Quantity, ReorderLevel FROM Item WHERE Quantity < ReorderLevel;

CREATE VIEW SupplierPerformance AS
SELECT s.SupplierID, s.SupplierName, COALESCE(SUM(od.Quantity),0) AS TotalSupplied
FROM Supplier s
LEFT JOIN Item i ON i.SupplierID = s.SupplierID
LEFT JOIN OrderDetails od ON od.ItemID = i.ItemID
GROUP BY s.SupplierID, s.SupplierName;

-- Stored procedure to safely reduce stock for an item
DELIMITER $$
CREATE PROCEDURE ReduceStock(IN p_item INT, IN p_qty INT)
BEGIN
  DECLARE curQty INT;
  SELECT Quantity INTO curQty FROM Item WHERE ItemID = p_item FOR UPDATE;
  IF curQty IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item not found';
  ELSEIF curQty < p_qty THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock';
  ELSE
    UPDATE Item SET Quantity = Quantity - p_qty WHERE ItemID = p_item;
  END IF;
END$$
DELIMITER ;

-- Trigger: after update Item.Quantity -> log changes to StockLog
DELIMITER $$
CREATE TRIGGER trg_item_after_update
AFTER UPDATE ON Item
FOR EACH ROW
BEGIN
  IF OLD.Quantity <> NEW.Quantity THEN
    INSERT INTO StockLog(ItemID, OldQty, NewQty, ChangeReason)
    VALUES (NEW.ItemID, OLD.Quantity, NEW.Quantity, CONCAT('Auto-log at ', NOW()));
  END IF;
END$$
DELIMITER ;

-- Sample data
INSERT INTO Supplier (SupplierName, City, ContactNo) VALUES
('Acme Supplies','Pune','+91-9876543210'),
('Global Parts','Mumbai','+91-9123456780');

INSERT INTO Item (ItemName, Category, Price, Quantity, ReorderLevel, SupplierID) VALUES
('Bolt M6','Hardware', 0.50, 200, 50, 1),
('Packing Tape','Packaging', 25.00, 30, 20, 2),
('Cardboard Box Medium','Packaging', 15.00, 12, 20, 2);

INSERT INTO Customer (CustomerName, City, Email) VALUES
('Rohan Sharma','Pune','rohan@example.com'),
('Priya Singh','Mumbai','priya@example.com');

INSERT INTO Warehouse (WarehouseName, City) VALUES ('Central Warehouse', 'Pune');

INSERT INTO Inventory (WarehouseID, ItemID, StockCount) VALUES (1,1,200),(1,2,30),(1,3,12);

-- Clean start transaction example data removed - orders will be created via API
