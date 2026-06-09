import { getCollection, addDocument, updateDocument, deleteDocument } from '../../firebase/firestore.js';
import { STATIC_NEWS } from './data.js';
import { escapeHtml, formatDate } from './utils.js';
import { openModal, confirmDelete, showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function fetchNews() {
  try {
    const data = await getCollection('news');
    const active = data.filter((n) => n.active !== false);
    return active.length ? active : STATIC_NEWS;
  } catch {
    return STATIC_NEWS;
  }
}

export async function fetchAllNews() {
  try {
    const data = await getCollection('news');
    return data.length ? data : STATIC_NEWS;
  } catch {
    return STATIC_NEWS;
  }
}

export function renderNewsCard(item) {
  return `
    <article class="news-card fade-up">
      ${item.imageUrl ? `<div class="news-card-image"><img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy"></div>` : ''}
      <div class="news-card-body">
        ${item.featured ? '<span class="news-featured-badge">Destacado</span>' : ''}
        <p class="news-card-date">${formatDate(item.date || item.createdAt)}</p>
        <h3 class="news-card-title">${escapeHtml(item.title)}</h3>
        <p class="news-card-desc">${escapeHtml(item.description)}</p>
      </div>
    </article>`;
}

export async function renderNewsGrid(containerId, limit = null) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const news = await fetchNews();
  const list = limit ? news.slice(0, limit) : news;
  el.innerHTML = list.length ? list.map(renderNewsCard).join('') : '<p class="text-center" style="color:var(--muted-foreground)">No hay novedades por el momento.</p>';
}

export async function initNewsAdmin() {
  const grid = document.getElementById('admin-news-grid');
  const items = await fetchAllNews();
  renderAdminNews(grid, items);
  document.getElementById('btn-add-news')?.addEventListener('click', () => openNewsModal(null, () => refreshAdmin(grid)));
}

async function refreshAdmin(grid) {
  renderAdminNews(grid, await fetchAllNews());
}

function renderAdminNews(grid, items) {
  grid.innerHTML = items.map((item) => `
    <div class="admin-card ${item.active ? '' : 'inactive'}">
      ${item.imageUrl ? `<div class="admin-card-image"><img src="${escapeHtml(item.imageUrl)}" alt=""></div>` : ''}
      <div class="admin-card-body">
        <div style="display:flex;justify-content:space-between;gap:0.5rem">
          <h3 class="admin-card-title">${escapeHtml(item.title)}</h3>
          <span class="admin-badge ${item.active ? 'active' : 'inactive'}">${item.active ? 'Activa' : 'Inactiva'}</span>
        </div>
        ${item.featured ? '<span class="admin-badge featured">Destacado</span>' : ''}
        <p class="admin-card-desc" style="margin-top:0.5rem">${formatDate(item.date || item.createdAt)}</p>
        <p class="admin-card-desc">${escapeHtml(item.description)}</p>
        <div class="admin-card-actions">
          <button class="admin-action-btn toggle" data-toggle="${item.id}">👁</button>
          <button class="admin-action-btn edit" data-edit="${item.id}">✏️</button>
          <button class="admin-action-btn delete" data-delete="${item.id}">🗑</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => openNewsModal(items.find((x) => x.id === btn.dataset.edit), () => refreshAdmin(grid)));
  });
  grid.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      confirmDelete('¿Eliminar esta novedad?', async () => {
        await deleteDocument('news', btn.dataset.delete);
        showToast('Novedad eliminada');
        await refreshAdmin(grid);
      });
    });
  });
  grid.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const item = items.find((x) => x.id === btn.dataset.toggle);
      await updateDocument('news', item.id, { active: !item.active });
      showToast('Actualizado');
      await refreshAdmin(grid);
    });
  });
}

function openNewsModal(item, onDone) {
  const form = item || { title: '', description: '', imageUrl: '', date: Date.now(), featured: false, active: true };
  const dateVal = new Date(form.date || form.createdAt || Date.now()).toISOString().slice(0, 10);

  openModal(item ? 'Editar novedad' : 'Nueva novedad', `
    <div class="form-group"><label>Título</label><input class="form-input" name="title" value="${escapeHtml(form.title)}" required></div>
    <div class="form-group"><label>Descripción</label><textarea class="form-textarea" name="description" required>${escapeHtml(form.description)}</textarea></div>
    <div class="form-group"><label>Fecha</label><input class="form-input" type="date" name="date" value="${dateVal}" required></div>
    <div class="form-group"><label>Imagen</label>${imageUploadHtml(form.imageUrl || '')}</div>
    <div class="form-checkbox-row"><input type="checkbox" name="featured" id="news-featured" ${form.featured ? 'checked' : ''}><label for="news-featured">Destacado</label></div>
    <div class="form-checkbox-row"><input type="checkbox" name="active" id="news-active" ${form.active !== false ? 'checked' : ''}><label for="news-active">Activa</label></div>
  `, async (overlay) => {
    const title = overlay.querySelector('[name="title"]').value.trim();
    const description = overlay.querySelector('[name="description"]').value.trim();
    if (!title || !description) throw new Error('Título y descripción son obligatorios');

    const data = {
      title,
      description,
      imageUrl: overlay.querySelector('[name="imageUrl"]').value,
      date: new Date(overlay.querySelector('[name="date"]').value).getTime(),
      featured: overlay.querySelector('[name="featured"]').checked,
      active: overlay.querySelector('[name="active"]').checked,
      createdAt: form.createdAt || Date.now(),
    };

    if (item) await updateDocument('news', item.id, data);
    else await addDocument('news', data);
    showToast(item ? 'Novedad actualizada' : 'Novedad publicada');
    onDone();
  });
  setupImageUpload(document.querySelector('[data-image-upload]'), (url) => { document.querySelector('[name="imageUrl"]').value = url; });
}
