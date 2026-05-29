// Simple client-side logic for login and tracking

document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = e.target[0].value;
    const password = e.target[1].value;
    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            // Store token in cookie via server response
            window.location.href = '/dashboard';
        } else {
            alert(data.message || 'Login failed');
        }
    } catch (err) {
        console.error(err);
        alert('Error during login');
    }
});

const trackBtn = document.getElementById('track-btn');
trackBtn?.addEventListener('click', async () => {
    const code = document.getElementById('tracking-code')?.value;
    if (!code) return;
    const res = await fetch(`/api/shipments/track?code=${encodeURIComponent(code)}`);
    const data = await res.json();
    const resultDiv = document.getElementById('tracking-result');
    if (res.ok) {
        resultDiv.innerHTML = `<p>Status: ${data.status}</p><p>Location: ${data.location}</p>`;
    } else {
        resultDiv.textContent = data.message || 'Tracking info not found';
    }
});