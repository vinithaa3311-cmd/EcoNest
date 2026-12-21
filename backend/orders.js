const express = require('express');
const router = express.Router();
const db = require('./db');

// Place Order
router.post('/place', (req, res) => {
    const { user_id, total_amount, items } = req.body;

    db.query(
        'INSERT INTO orders (user_id, total_amount) VALUES (?, ?)',
        [user_id, total_amount],
        (err, result) => {
            if (err) return res.status(500).send(err);

            const orderId = result.insertId;

            const values = items.map(item => [
                orderId,
                item.id,
                item.quantity,
                item.price
            ]);

            db.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
                [values],
                (err) => {
                    if (err) return res.status(500).send(err);

                    res.json({
                        message: 'Order Placed Successfully!',
                        orderId: orderId
                    });
                }
            );
        }
    );
});

// Get My Orders
router.get('/myorders/:userId', (req, res) => {
    const userId = req.params.userId;

    db.query(
        'SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC',
        [userId],
        (err, result) => {
            if (err) return res.status(500).send(err);

            res.json(result);
        }
    );
});

// Get Order Details
router.get('/details/:userId/:orderId', (req, res) => {
    const { userId, orderId } = req.params;

    const sql = `
        SELECT p.name, oi.quantity, oi.price
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.user_id = ? AND o.id = ?
    `;

    db.query(sql, [userId, orderId], (err, result) => {
        if (err) return res.status(500).send(err);

        res.json(result);
    });
});

module.exports = router;