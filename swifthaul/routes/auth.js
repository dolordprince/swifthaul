const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'users.json');

// Generate JWT token
function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'swifthaul_jwt_secret', { expiresIn: '1d' });
}

// Login route
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  // In a real app, validate password against database
  // For now, simulate user
  const user = {
    id: 1,
    email: 'admin@example.com',
    password: 'temp_password', // Replace with hashed password
    role: 'admin'
  };
  
  if (user.email === email && user.password === password) {
    const token = generateToken(user);
    res.cookie('adminToken', token, { maxAge: 86400000 }); // 24h
    res.json({ token, user });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Register route (simplified)
router.post('/register', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  
  // Check if user exists
  const users = JSON.parse(fs.readFileSync(DB_PATH));
  const existing = users.find(u => u.email === email);
  
  if (existing) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  // Create new user
  const newUser = {
    id: users.length + 1,
    email, 
    password: 'temp_password', // Should hash in real app
    role: 'user'
  };
  users.push(newUser);
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2));
  
  res.json({ message: 'User created successfully' });
});

// Logout route
router.post('/logout', (req, res) => {
  res.clearCookie('adminToken');
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;