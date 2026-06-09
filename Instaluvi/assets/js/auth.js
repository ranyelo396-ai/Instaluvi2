import { onAuthChange, logout as firebaseLogout } from '../../firebase/auth.js';

export function requireAuth() {
  return new Promise((resolve) => {
    onAuthChange((user) => {
      if (user) {
        resolve(user);
      } else {
        const loginPath = window.location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
        window.location.href = loginPath;
      }
    });
  });
}

export async function logout() {
  await firebaseLogout();
  const loginPath = window.location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
  window.location.href = loginPath;
}
