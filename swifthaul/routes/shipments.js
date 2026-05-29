// Shipment API routes
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'shipments.json');

// Ensure database exists
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ shipments: [] }, null, 2));
}

// Get all shipments
router.get('/', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  res.json(data.shipments);
});

// Get single shipment by tracking code
router.get('/track', (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({ message: 'Tracking code required' });
  }
  
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  const shipment = data.shipments.find(s => s.tracking_code === code);
  
  if (shipment) {
    res.json(shipment);
  } else {
    res.status(404).json({ message: 'Shipment not found' });
  }
});

// Create shipment
router.post('/', (req, res) => {
  const shipment = req.body;
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  shipment.id = data.shipments.length + 1;
  data.shipments.push(shipment);
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  res.status(201).json(shipment);
});

// Update shipment
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  const index = data.shipments.findIndex(s => s.id == id);
  
  if (index !== -1) {
    Object.assign(data.shipments[index], updates);
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    res.json(data.shipments[index]);
  } else {
    res.status(404).json({ message: 'Shipment not found' });
  }
});

// Delete shipment
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  data.shipments = data.shipments.filter(s => s.id != id);
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  res.json({ message: 'Shipment deleted' });
});

module.exports = router;