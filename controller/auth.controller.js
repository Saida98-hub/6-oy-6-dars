const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// POST /register
const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Enter email and password" });
    }

    // Email format tekshirish
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Email format is wrong" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "The password must be at least 6 characters long" });
    }

    const existing = await db.query('SELECT id FROM users WHERE email=$1', [email]);
    if (existing.rows.length) {
      return res.status(409).json({ message: "Email exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      'INSERT INTO users(email, password) VALUES($1, $2) RETURNING id, email, created_at',
      [email, hash]
    );

    res.status(201).json({
      message: "Successfully registered",
      user: result.rows[0]
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// POST /login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Enter email and password" });
    }

    const user = await db.query('SELECT * FROM users WHERE email=$1', [email]);

    if (!user.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.rows[0].password);

    if (!match) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = jwt.sign(
      { id: user.rows[0].id, email: user.rows[0].email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: "Successful",
      token,
      user: { id: user.rows[0].id, email: user.rows[0].email }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /me - joriy foydalanuvchi ma'lumoti
const getMe = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, created_at FROM users WHERE id=$1',
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { register, login, getMe };
