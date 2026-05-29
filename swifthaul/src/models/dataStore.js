const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SHIPMENTS_FILE = path.join(DATA_DIR, 'shipments.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize default users
const initUsers = () => {
  if (!fs.existsSync(USERS_FILE)) {
    const superadmin = {
      id: '1',
      username: 'superadmin',
      email: 'superadmin@swifthaul.com',
      password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // superadmin123
      role: 'superadmin'
    };
    const manager = {
      id: '2',
      username: 'manager',
      email: 'manager@swifthaul.com',
      password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // manager123
      role: 'manager'
    };
    const staff = {
      id: '3',
      username: 'staff',
      email: 'staff@swifthaul.com',
      password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // staff123
      role: 'staff'
    };
    const user = {
      id: '4',
      username: 'user1',
      email: 'user@example.com',
      password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // pass123
      role: 'user'
    };
    const userData = [superadmin, manager, staff, user];
    fs.writeFileSync(USERS_FILE, JSON.stringify(userData, null, 2));
    console.log('Default admin users created');
  }
};

// Initialize shipments
const initShipments = () => {
  if (!fs.existsSync(SHIPMENTS_FILE)) {
    const shipments = [
      {
        id: 'SHP001',
        trackingNumber: 'SH2024001',
        sender: 'John Doe',
        senderAddress: '123 Main St, New York, NY 10001',
        recipient: 'Jane Smith',
        recipientAddress: '456 Oak Ave, Los Angeles, CA 90001',
        packageType: 'Box',
        weight: '5 lbs',
        status: 'Delivered',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-20T14:30:00Z'
      },
      {
        id: 'SHP002',
        trackingNumber: 'SH2024002',
        sender: 'ABC Corp',
        senderAddress: '789 Business Rd, Chicago, IL 60601',
        recipient: 'XYZ LLC',
        recipientAddress: '321 Commerce St, Houston, TX 77001',
        packageType: 'Pallet',
        weight: '150 lbs',
        status: 'In Transit',
        origin: 'Chicago, IL',
        destination: 'Houston, TX',
        createdAt: '2024-01-25T09:00:00Z',
        updatedAt: '2024-01-26T11:00:00Z'
      },
      {
        id: 'SHP003',
        trackingNumber: 'SH2024003',
        sender: 'Mike Johnson',
        senderAddress: '555 Pine Ln, Seattle, WA 98101',
        recipient: 'Sarah Williams',
        recipientAddress: '888 Elm Dr, Miami, FL 33101',
        packageType: 'Envelope',
        weight: '1 lb',
        status: 'Pending',
        origin: 'Seattle, WA',
        destination: 'Miami, FL',
        createdAt: '2024-01-28T08:00:00Z',
        updatedAt: '2024-01-28T08:00:00Z'
      }
    ];
    fs.writeFileSync(SHIPMENTS_FILE, JSON.stringify(shipments, null, 2));
    console.log('Sample shipments created');
  }
};

// Initialize notifications
const initNotifications = () => {
  if (!fs.existsSync(NOTIFICATIONS_FILE)) {
    const notifications = [];
    fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(notifications, null, 2));
  }
};

module.exports = {
  getUsers: () => JSON.parse(fs.readFileSync(USERS_FILE)),
  saveUsers: (users) => fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)),
  
  getShipments: () => JSON.parse(fs.readFileSync(SHIPMENTS_FILE)),
  saveShipments: (shipments) => fs.writeFileSync(SHIPMENTS_FILE, JSON.stringify(shipments, null, 2)),
  
  getNotifications: () => JSON.parse(fs.readFileSync(NOTIFICATIONS_FILE)),
  saveNotifications: (notifications) => fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(notifications, null, 2)),
  
  init: () => {
    initUsers();
    initShipments();
    initNotifications();
  }
};
