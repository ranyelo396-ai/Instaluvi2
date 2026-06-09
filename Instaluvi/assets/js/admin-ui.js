import { uploadToCloudinary } from './cloudinary.js';
import { escapeHtml } from './utils.js';

let toastContainer = null;

export function showToast(message, type = 'success') {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const toast = document.createElement('div');
  toast.className = `toast-item toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

export function openModal(title, bodyHtml, onSave) {
  const overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.innerHTML = `
    <div class="admin-modal">
      <div class="admin-modal-header">
        <h2>${escapeHtml(title)}</h2>
        <button class="admin-action-btn" data-close>&times;</button>
      </div>
      <div class="admin-modal-body">${bodyHtml}</div>
      <div class="admin-modal-footer">
        <button class="admin-btn-secondary" data-close>Cancelar</button>
        <button class="admin-btn-primary" data-save>Guardar</button>
      </div>
    </div>
  `;

  const close = () => overlay.remove();
  overlay.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', close));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  overlay.querySelector('[data-save]').addEventListener('click', async () => {
    const btn = overlay.querySelector('[data-save]');
    btn.disabled = true;
    btn.textContent = 'Guardando...';
    try {
      await onSave(overlay);
      close();
    } catch (err) {
      showToast(err.message || 'Error al guardar', 'error');
      btn.disabled = false;
      btn.textContent = 'Guardar';
    }
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function confirmDelete(message, onConfirm) {
  openModal('Confirmar eliminación', `<p style="color:#6b7280;font-size:0.875rem">${escapeHtml(message)}</p>`, async () => {
    await onConfirm();
  });
}

export function setupImageUpload(container, onUploaded) {
  const input = container.querySelector('input[type="file"]');
  const preview = container.querySelector('.upload-preview');

  container.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    container.classList.add('uploading');
    try {
      const url = await uploadToCloudinary(file);
      if (preview) {
        preview.innerHTML = `<img src="${url}" alt="Preview">`;
        container.classList.add('has-image');
      }
      onUploaded(url);
      showToast('Imagen subida correctamente');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      container.classList.remove('uploading');
    }
  });
}

export function imageUploadHtml(currentUrl = '') {
  return `
    <div class="image-upload ${currentUrl ? 'has-image' : ''}" data-image-upload>
      <input type="file" accept="image/*">
      <div class="upload-preview">
        ${currentUrl ? `<img src="${currentUrl}" alt="Preview">` : '<p>Haz clic para subir imagen</p>'}
      </div>
    </div>
    <input type="hidden" name="imageUrl" value="${escapeHtml(currentUrl)}">
  `;
}

export function renderAdminSidebar(activePage) {
  const pages = [
    { label: 'Dashboard', href: 'dashboard.html', icon: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z' },
    { label: 'Productos', href: 'products.html', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { label: 'Galería', href: 'gallery.html', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { label: 'Sucursales', href: 'branches.html', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z' },
    { label: 'Novedades', href: 'news.html', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2' },
    { label: 'Promociones', href: 'promotions.html', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z' },
    { label: 'Ajustes', href: 'settings.html', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
  ];

  const nav = pages.map((p) => `
    <a href="${p.href}" class="${activePage === p.href ? 'active' : ''}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${p.icon}"/></svg>
      ${p.label}
    </a>
  `).join('');

  return `
    <aside class="admin-sidebar" id="admin-sidebar">
      <div class="admin-sidebar-brand">
        <div class="brand-name">instaluvi</div>
        <div class="brand-sub">Admin Panel</div>
      </div>
      <nav class="admin-nav">${nav}</nav>
      <div class="admin-sidebar-footer">
        <div class="admin-user-email" id="admin-user-email"></div>
        <button class="admin-logout-btn" id="admin-logout-btn">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
          Cerrar Sesión
        </button>
      </div>
    </aside>`;
}

export async function initAdminLayout(activePage) {
  const { requireAuth, logout } = await import('./auth.js');
  const user = await requireAuth();

  document.getElementById('admin-sidebar-wrap').innerHTML = renderAdminSidebar(activePage);
  document.getElementById('admin-user-email').textContent = user.email || '';
  document.getElementById('admin-logout-btn').addEventListener('click', logout);

  document.getElementById('admin-menu-btn')?.addEventListener('click', () => {
    const wrap = document.createElement('div');
    wrap.className = 'admin-sidebar-mobile';
    wrap.innerHTML = renderAdminSidebar(activePage) + '<div class="admin-sidebar-backdrop"></div>';
    const emailEl = wrap.querySelector('#admin-user-email');
    if (emailEl) emailEl.textContent = user.email || '';
    wrap.querySelector('.admin-sidebar-backdrop').addEventListener('click', () => wrap.remove());
    wrap.querySelector('#admin-logout-btn').addEventListener('click', logout);
    document.body.appendChild(wrap);
  });
}
