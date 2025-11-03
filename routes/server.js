// server.js
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import itemsRouter from './items.js';
import suppliersRouter from './suppliers.js';
import ordersRouter from './orders.js';
import customersRouter from './customers.js';
import shipmentsRouter from './shipments.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();

// Set up view engine
app.set('view engine', 'ejs');
app.set('views', join(__dirname, '../views'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, '../public')));

// API Routes
app.use('/api/items', itemsRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/customers', customersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/shipments', shipmentsRouter);

// View Routes
// Moved to main server.js

app.get('/items', (req, res) => {
    res.render('items', { title: 'Items Management' });
});

app.get('/suppliers', (req, res) => {
    res.render('suppliers', { title: 'Suppliers Management' });
});

app.get('/customers', (req, res) => {
    res.render('customers', { title: 'Customers Management' });
});

app.get('/orders', (req, res) => {
    res.render('orders', { title: 'Orders Management' });
});

app.get('/shipments', (req, res) => {
    res.render('shipments', { title: 'Shipments Tracking' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { 
        title: 'Error',
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).render('404', { 
        title: 'Page Not Found',
        message: 'The page you are looking for does not exist.'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Views directory: ${app.get('views')}`);
});
