require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'swifthaul_super_secret_key_123';

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'admin')));

// JWT Middleware for Admin Protection
const adminAuth = (req, res, next) => {
  const token = req.cookies.adminToken;
  if (!token) {
    return res.redirect('/admin/login.html');
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.redirect('/admin/login.html');
  }
};

// Import Routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const shipmentRoutes = require('./routes/shipments');

// API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/admin', adminAuth, adminRoutes);

// Static routes for Admin
app.get('/admin', adminAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'login.html'));
});

// Home Route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`SwiftHaul server running at http://localhost:${PORT}`);
});