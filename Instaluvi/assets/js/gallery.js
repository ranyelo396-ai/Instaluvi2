import { getCollection, addDocument, updateDocument, deleteDocument } from '../../firebase/firestore.js';
import { STATIC_GALLERY, GALLERY_TABS } from './data.js';
import { escapeHtml } from './utils.js';
import { openModal, confirmDelete, showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function fetchGallery() {
  try {
    const data = await getCollection('gallery');
    return data.length ? data : STATIC_GALLERY;
  } catch {
    return STATIC_GALLERY;
  }
}

export function renderGalleryTabs(containerId, active = 'Todos') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = GALLERY_TABS.map(
    (tab) => `<button class="gallery-tab ${tab === active ? 'active' : ''}" data-tab="${tab}">${tab}</button>`
  ).join('');
}

export function renderGalleryGrid(containerId, items, limit = null) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const list = limit ? items.slice(0, limit) : items;
  el.innerHTML = list.map((item, i) => `
    <div class="gallery-item ${i === 0 ? 'featured' : ''} fade-up" data-category="${escapeHtml(item.category)}" data-lightbox="${escapeHtml(item.imageUrl)}">
      <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title || item.category)}" loading="lazy">
      <div class="gallery-overlay"><span class="gallery-tag">${escapeHtml(item.category)}</span></div>
    </div>
  `).join('');
}

export async function renderGalleryPage(containerId, tabsId, limit = null) {
  const items = await fetchGallery();
  renderGalleryTabs(tabsId);
  renderGalleryGrid(containerId, items, limit);
}

const CATEGORIES = ['Ventanas', 'Puertas', 'Proyectos', 'Instalaciones'];

export async function initGalleryAdmin() {
  const grid = document.getElementById('admin-gallery-grid');
  const items = await fetchGallery();
  renderAdminGallery(grid, items);
  document.getElementById('btn-add-gallery')?.addEventListener('click', () => openGalleryModal(null, () => refreshAdmin(grid)));
}

async function refreshAdmin(grid) {
  renderAdminGallery(grid, await fetchGallery());
}

function renderAdminGallery(grid, items) {
  grid.innerHTML = items.map((item) => `
    <div class="admin-card">
      <div class="admin-card-image"><img src="${escapeHtml(item.imageUrl)}" alt=""></div>
      <div class="admin-card-body">
        <h3 class="admin-card-title">${escapeHtml(item.title || item.category)}</h3>
        <span class="admin-badge featured">${escapeHtml(item.category)}</span>
        <div class="admin-card-actions" style="margin-top:0.75rem">
          <button class="admin-action-btn edit" data-edit="${item.id}">✏️</button>
          <button class="admin-action-btn delete" data-delete="${item.id}">🗑</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => openGalleryModal(items.find((x) => x.id === btn.dataset.edit), () => refreshAdmin(grid)));
  });
  grid.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      confirmDelete('¿Eliminar esta imagen?', async () => {
        await deleteDocument('gallery', btn.dataset.delete);
        showToast('Imagen eliminada');
        await refreshAdmin(grid);
      });
    });
  });
}

function openGalleryModal(item, onDone) {
  const form = item || { imageUrl: '', category: 'Ventanas', title: '' };
  openModal(item ? 'Editar imagen' : 'Nueva imagen', `
    <div class="form-group"><label>Título</label><input class="form-input" name="title" value="${escapeHtml(form.title || '')}"></div>
    <div class="form-group"><label>Categoría</label>
      <select class="form-select" name="category">${CATEGORIES.map((c) => `<option ${form.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label>Imagen</label>${imageUploadHtml(form.imageUrl)}</div>
  `, async (overlay) => {
    const data = {
      title: overlay.querySelector('[name="title"]').value.trim(),
      category: overlay.querySelector('[name="category"]').value,
      imageUrl: overlay.querySelector('[name="imageUrl"]').value,
      createdAt: form.createdAt || Date.now(),
    };
    if (!data.imageUrl) throw new Error('La imagen es obligatoria');
    if (item) await updateDocument('gallery', item.id, data);
    else await addDocument('gallery', data);
    showToast(item ? 'Imagen actualizada' : 'Imagen agregada');
    onDone();
  });
  setupImageUpload(document.querySelector('[data-image-upload]'), (url) => { document.querySelector('[name="imageUrl"]').value = url; });
}
