// Admin auth routes
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

// Database paths
const ADMIN_DB_PATH = path.join(__dirname, '..', '..', 'db', 'users.json');

// Generate JWT token
function generateAdminToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'swifthaul_admin_jwt_secret', { expiresIn: '1d' });
}

// Admin login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  // Load existing users
  if (!fs.existsSync(ADMIN_DB_PATH)) {
    return res.status(404).json({ error: 'No admin database found' });
  }
  
  const users = JSON.parse(fs.readFileSync(ADMIN_DB_PATH));
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const token = generateAdminToken(user);
    res.cookie('adminToken', token, { maxAge: 86400000 }); // 24h
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        role: user.role, 
        email: user.email 
      } 
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Create/update user
router.post('/users', (req, res) => {
  const { email, password, role } = req.body;
  
  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Load existing users
  if (!fs.existsSync(ADMIN_DB_PATH)) {
    const users = { users: [] };
    fs.writeSync(ADMIN_DB_PATH, JSON.stringify(users));
  }
  
  const usersData = JSON.parse(fs.readFileSync(ADMIN_DB_PATH));
  const existing = usersData.users.find(u => u.email === email);
  
  if (existing) {
    // Update existing user
    Object.assign(existing, { password, role });
  } else {
    // Add new user
    usersData.users.push({ email, password, role });
  }
  
  fs.writeFileSync(ADMIN_DB_PATH, JSON.stringify(usersData, null, 2));
  res.json({ message: 'User saved successfully' });
});

// Get all users
router.get('/users', (req, res) => {
  if (!fs.existsSync(ADMIN_DB_PATH)) {
    return res.json({ users: [] });
  }
  
  const usersData = JSON.parse(fs.readFileSync(ADMIN_DB_PATH));
  res.json(usersData);
});

module.exports = router;