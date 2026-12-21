const express = require('express');
const cors = require('cors');
const db = require('./db');
const auth = require('./auth');
const orders = require('./orders');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', auth);

app.get('/', (req, res) => {
    res.send('Welcome to EcoNest Backend!');
});
app.get('/test', (req, res) => {
    res.send('TEST WORKING');
});
app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products', (err, result) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.json(result);
    });
});

const PORT = 5001;
app.use('/api/orders', orders);
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});