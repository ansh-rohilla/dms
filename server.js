// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import session from 'express-session';
import flash from 'connect-flash';
import itemsRouter from './routes/items.js';
import suppliersRouter from './routes/suppliers.js';
import ordersRouter from './routes/orders.js';
import customersRouter from './routes/customers.js';
import shipmentsRouter from './routes/shipments.js';
import inventoryRouter from './routes/inventory.js';
import { pool } from './config/db.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();

// Set up view engine
app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, 'public')));

// Session and flash
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: process.env.NODE_ENV === 'production' }
}));
app.use(flash());

// Make user session and flash messages available to all templates
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    next();
});

// Make database pool available to all routes
app.use((req, res, next) => {
    req.db = pool;
    next();
});

// API Routes
app.use('/api/items', itemsRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/customers', customersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/shipments', shipmentsRouter);
import reportsRouter from './routes/reports.js';
app.use('/api/reports', reportsRouter);

// View Routes
app.use('/orders', ordersRouter);
app.use('/shipments', shipmentsRouter);
app.use('/inventory', inventoryRouter);

// Home route
app.get('/', async (req, res, next) => {
    try {
        // Get counts for dashboard
        const [items] = await pool.query('SELECT COUNT(*) as count FROM Item');
        const [customers] = await pool.query('SELECT COUNT(*) as count FROM Customer');
        const [orders] = await pool.query('SELECT COUNT(*) as count FROM Orders');
        
        // Get shipment count
        let shipmentsCount = 0;
        try {
            // Using backticks to ensure the table name is properly quoted
            const [shipments] = await pool.query('SELECT COUNT(*) as count FROM `Shipment`');
            shipmentsCount = shipments[0].count;
            console.log(`Found ${shipmentsCount} shipments in the database`);
        } catch (err) {
            console.error('Error getting shipment count:', err);
            // Continue with 0 if there's an error
        }
        
        const renderData = { 
            title: 'Smart Logistics - Dashboard',
            active: 'dashboard',
            counts: {
                items: items[0].count || 0,
                customers: customers[0].count || 0,
                orders: orders[0].count || 0,
                shipments: shipmentsCount
            }
        };
        
        console.log('Data being passed to template:', JSON.stringify(renderData, null, 2));
        
        res.render('index', renderData);
    } catch (error) {
        console.error('Error loading dashboard:', error);
        next(error); // Pass error to the error handler
    }
});

// Other view routes
app.get('/items', (req, res) => {
    res.redirect('/inventory');
});

app.get('/suppliers', (req, res) => {
    res.render('suppliers', { 
        title: 'Suppliers Management',
        active: 'suppliers'
    });
});

app.get('/customers', (req, res) => {
    res.render('customers', { 
        title: 'Customers Management',
        active: 'customers'
    });
});

app.get('/orders', (req, res) => {
    res.render('orders', { title: 'Orders Management' });
});

app.get('/shipments', (req, res) => {
    res.render('shipments', { title: 'Shipments Tracking' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    
    // If headers already sent, delegate to the default Express error handler
    if (res.headersSent) {
        return next(err);
    }
    
    // Set status code
    const statusCode = err.status || 500;
    
    // Send JSON response for API routes
    if (req.originalUrl.startsWith('/api/')) {
        return res.status(statusCode).json({
            error: {
                message: err.message || 'Internal Server Error',
                ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
            }
        });
    }
    
    // Render error page for regular routes
    res.status(statusCode).render('error', {
        title: 'Error',
        message: err.message || 'Something went wrong!',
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

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Views directory: ${app.get('views')}`);
    console.log('Environment:', process.env.NODE_ENV || 'development');
    console.log('Current working directory:', process.cwd());
});
