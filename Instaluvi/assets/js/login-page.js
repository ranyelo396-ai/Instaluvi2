import { login } from '../../firebase/auth.js';
import { onAuthChange } from '../../firebase/auth.js';

onAuthChange((user) => {
  if (user) window.location.href = 'admin/dashboard.html';
});

document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const errorEl = document.getElementById('login-error');
  const btn = form.querySelector('[type="submit"]');
  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Iniciando...';

  try {
    await login(form.email.value, form.password.value);
    window.location.href = 'admin/dashboard.html';
  } catch {
    errorEl.textContent = 'Credenciales inválidas. Por favor, intente de nuevo.';
    btn.disabled = false;
    btn.textContent = 'Iniciar Sesión';
  }
});
