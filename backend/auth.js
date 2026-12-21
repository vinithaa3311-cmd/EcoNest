const express = require('express');
const router = express.Router();
const db = require('./db');
const bcrypt = require('bcryptjs');

// Register API
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).send('All fields are required');
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword],
            (err, result) => {
                if (err) {
                    return res.status(400).send('Email already registered');
                }

                res.send('Registration Successful');
            }
        );
    } catch (error) {
        res.status(500).send('Server Error');
    }
});

// Login API
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        async (err, result) => {
            if (err) {
                return res.status(500).send('Database Error');
            }

            if (result.length === 0) {
                return res.status(401).send('User not found');
            }

            const user = result[0];
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).send('Invalid Password');
            }

            res.json({
                message: 'Login Successful',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
});

module.exports = router;