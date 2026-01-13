const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database Connection Pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', // Change this to your MySQL username
    password: 'PasswordBaruAnda', // Change this to your MySQL password
    database: 'admin_shop_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Routes

// 1. Dashboard: List all purchases and products for the form
app.get('/', async (req, res) => {
    try {
        const [purchases] = await pool.query(`
            SELECT p.id, pr.name as product_name, p.quantity, p.total_price, p.status, p.transaction_date 
            FROM purchases p 
            JOIN products pr ON p.product_id = pr.id 
            ORDER BY p.transaction_date DESC
        `);
        
        const [products] = await pool.query('SELECT * FROM products');
        
        res.render('index', { purchases, products });
    } catch (err) {
        console.error(err);
        res.status(500).send('Database Error');
    }
});

// 2. Create Purchase (Transaction)
app.post('/purchase', async (req, res) => {
    const { product_id, quantity } = req.body;
    const qty = parseInt(quantity);
    
    if (!product_id || isNaN(qty) || qty <= 0) {
        return res.status(400).send("Invalid Input");
    }

    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();

        // Check Stock and Price
        const [productRows] = await connection.query('SELECT price FROM products WHERE id = ?', [product_id]);
        const [stockRows] = await connection.query('SELECT stock_quantity FROM stocks WHERE product_id = ? FOR UPDATE', [product_id]);

        if (productRows.length === 0 || stockRows.length === 0) {
            throw new Error('Product not found');
        }

        const price = productRows[0].price;
        const currentStock = stockRows[0].stock_quantity;

        if (currentStock < qty) {
            throw new Error('Insufficient Stock');
        }

        const totalPrice = price * qty;

        // Deduct Stock
        await connection.query('UPDATE stocks SET stock_quantity = stock_quantity - ? WHERE product_id = ?', [qty, product_id]);

        // Insert Purchase
        await connection.query('INSERT INTO purchases (product_id, quantity, total_price, status) VALUES (?, ?, ?, ?)', 
            [product_id, qty, totalPrice, 'Pending']); // Default to Pending, logic could be 'Completed' immediately if payment is assumed

        await connection.commit();
        res.redirect('/');

    } catch (err) {
        await connection.rollback();
        console.error("Transaction Error:", err.message);
        res.status(500).send(`Transaction Failed: ${err.message}`);
    } finally {
        connection.release();
    }
});

// 3. Cancel Purchase (Transaction)
app.post('/purchase/:id/cancel', async (req, res) => {
    const purchaseId = req.params.id;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Get Purchase Details
        const [purchaseRows] = await connection.query('SELECT product_id, quantity, status FROM purchases WHERE id = ? FOR UPDATE', [purchaseId]);

        if (purchaseRows.length === 0) {
            throw new Error('Purchase not found');
        }

        const { product_id, quantity, status } = purchaseRows[0];

        if (status === 'Cancelled') {
            throw new Error('Already Cancelled');
        }

        // Update Purchase Status
        await connection.query('UPDATE purchases SET status = ? WHERE id = ?', ['Cancelled', purchaseId]);

        // Restore Stock
        await connection.query('UPDATE stocks SET stock_quantity = stock_quantity + ? WHERE product_id = ?', [quantity, product_id]);

        await connection.commit();
        res.redirect('/');

    } catch (err) {
        await connection.rollback();
        console.error("Cancellation Error:", err.message);
        res.status(500).send(`Cancellation Failed: ${err.message}`);
    } finally {
        connection.release();
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
