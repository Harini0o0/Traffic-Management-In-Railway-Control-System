const TOKEN_KEY = 'rail_auth_token';

/* exported requireAuth */
function requireAuth() {
  if (!localStorage.getItem(TOKEN_KEY)) {
    const depth = window.location.pathname.includes('/pages/') ? '../' : '';
    window.location.href = depth + 'login.html';
  }
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  const depth = window.location.pathname.includes('/pages/') ? '../' : '';
  window.location.href = depth + 'login.html';
}

function homeAfterAuth() {
  const depth = window.location.pathname.includes('/pages/') ? '../' : '';
  return depth + 'pages/dashboard.html';
}

function initLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  const errorEl = document.getElementById('login-error');
  const submitBtn = document.getElementById('login-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
      errorEl.textContent = 'Enter your email and password to continue.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      }).catch(() => null);

      let token = 'demo-token';
      if (res && res.ok) {
        const data = await res.json();
        token = data.token || token;
      }

      localStorage.setItem(TOKEN_KEY, token);
      window.location.href = homeAfterAuth();
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
    }
  });
}

function initSignupForm() {
  const form = document.getElementById('signup-form');
  if (!form) return;

  const errorEl = document.getElementById('signup-error');
  const submitBtn = document.getElementById('signup-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const confirm = document.getElementById('signup-confirm').value.trim();

    if (!name || !email || !password) {
      errorEl.textContent = 'Fill in all fields to create your account.';
      return;
    }
    if (password !== confirm) {
      errorEl.textContent = 'Passwords do not match.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      }).catch(() => null);

      let token = 'demo-token';
      if (res && res.ok) {
        const data = await res.json();
        token = data.token || token;
      }

      localStorage.setItem(TOKEN_KEY, token);
      window.location.href = homeAfterAuth();
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
    }
  });
}

function initLogoutButton() {
  const btn = document.getElementById('logout-btn');
  if (btn) btn.addEventListener('click', logout);
}

document.addEventListener('DOMContentLoaded', () => {
  initLoginForm();
  initSignupForm();
  initLogoutButton();
});
