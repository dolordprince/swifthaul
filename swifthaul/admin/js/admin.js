// Admin dashboard frontend logic
const API_BASE = '/api/admin';

document.getElementById('admin-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    
    const data = await res.json();
    if (res.ok) {
        window.location.href = '/admin';
    } else {
        document.getElementById('error-message').textContent = data.error || 'Login failed';
    }
});

document.getElementById('logout-btn')?.addEventLisnter('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
});

// Fetch dashboard stats
async function loadDashboard() {
    const res = await fetch('/api/admin/stats');
    const data = await res.json();
    document.getElementById('total-shipments').textContent = data.total || 0;
    document.getElementById('in-transit').textContent = data.inTransit || 0;
    document.getElementById('delivered').textContent = data.delivered || 0;
    document.getElementById('pending').textContent = data.pending || 0;
}

// Load shipments on dashboard
async function loadShipments() {
    const res = await fetch('/api/admin/shipments');
    const shipments = await res.json();
    const container = document.getElementById('shipments-list');
    container.innerHTML = shipments.map(s => `
        <div class="shipment-item">
            <strong>${s.tracking_code}</strong>
            <span>Status: ${s.status}</span>
        </div>
    `).join('');
}

// Handle navigation
document.querySelectorAll('.nav-links a').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = e.target.getAttribute('href').substring(1);
        document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
        document.getElementById(target).classList.add('active');
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        e.target.classList.add('active');
    });
});

// Initial load
if (document.getElementById('dashboard')) {
    loadDashboard();
    loadShipments();
}