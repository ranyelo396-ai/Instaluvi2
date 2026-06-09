import { getCollection, addDocument, updateDocument, deleteDocument } from '../../firebase/firestore.js';
import { STATIC_PRODUCTS } from './data.js';
import { escapeHtml } from './utils.js';
import { icons } from './icons.js';
import { getWhatsAppUrl } from './whatsapp.js';
import { openModal, confirmDelete, showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function fetchProducts() {
  try {
    const data = await getCollection('products');
    return data.length ? data.filter((p) => p.active !== false) : STATIC_PRODUCTS;
  } catch {
    return STATIC_PRODUCTS;
  }
}

export async function fetchAllProducts() {
  try {
    const data = await getCollection('products');
    return data.length ? data : STATIC_PRODUCTS;
  } catch {
    return STATIC_PRODUCTS;
  }
}

export function renderProductCard(p) {
  const waUrl = getWhatsAppUrl(`Hola INSTALUVI, deseo cotizar: ${p.title}`);
  return `
    <article class="product-card fade-up">
      <div class="product-card-image">
        <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.style.opacity='0'">
        <div class="product-badge">${icons.window}</div>
      </div>
      <div class="product-card-body">
        <h3 class="product-card-title">${escapeHtml(p.title)}</h3>
        <p class="product-card-desc">${escapeHtml(p.description)}</p>
        <div class="product-card-footer">
          <a href="contacto.html" class="section-link">Ver más ${icons.arrowRight}</a>
          <a href="${waUrl}" target="_blank" rel="noreferrer" class="product-wa-btn">${icons.whatsapp.replace('width="17"','width="14"').replace('height="17"','height="14"')}</a>
        </div>
      </div>
    </article>`;
}

export async function renderProductsGrid(containerId, limit = null) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const products = await fetchProducts();
  const list = limit ? products.slice(0, limit) : products;
  el.innerHTML = list.map(renderProductCard).join('');
}

const CATEGORIES = ['Ventanas', 'Puertas', 'Otros'];

export async function initProductsAdmin() {
  const grid = document.getElementById('admin-products-grid');
  const products = await fetchAllProducts();
  renderAdminProducts(grid, products);

  document.getElementById('btn-add-product')?.addEventListener('click', () => openProductModal(null, () => refreshAdmin(grid)));
}

async function refreshAdmin(grid) {
  const products = await fetchAllProducts();
  renderAdminProducts(grid, products);
}

function renderAdminProducts(grid, products) {
  grid.innerHTML = products.map((p) => `
    <div class="admin-card ${p.active ? '' : 'inactive'}">
      <div class="admin-card-image"><img src="${escapeHtml(p.imageUrl)}" alt=""></div>
      <div class="admin-card-body">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem">
          <h3 class="admin-card-title">${escapeHtml(p.title)}</h3>
          <span class="admin-badge ${p.active ? 'active' : 'inactive'}">${p.active ? 'Activo' : 'Inactivo'}</span>
        </div>
        <p class="admin-card-desc">${escapeHtml(p.description)}</p>
        <div class="admin-card-actions">
          <button class="admin-action-btn toggle" data-toggle="${p.id}" data-field="active" title="Activar/Desactivar">👁</button>
          <button class="admin-action-btn toggle" data-toggle="${p.id}" data-field="featured" title="Destacado">⭐</button>
          <button class="admin-action-btn edit" data-edit="${p.id}">✏️</button>
          <button class="admin-action-btn delete" data-delete="${p.id}">🗑</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = products.find((x) => x.id === btn.dataset.edit);
      openProductModal(p, () => refreshAdmin(grid));
    });
  });

  grid.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      confirmDelete('¿Eliminar este producto?', async () => {
        await deleteDocument('products', btn.dataset.delete);
        showToast('Producto eliminado');
        await refreshAdmin(grid);
      });
    });
  });

  grid.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = products.find((x) => x.id === btn.dataset.toggle);
      const field = btn.dataset.field;
      await updateDocument('products', p.id, { [field]: !p[field] });
      showToast('Actualizado');
      await refreshAdmin(grid);
    });
  });
}

function openProductModal(product, onDone) {
  const isEdit = !!product;
  const form = product || { title: '', description: '', category: 'Ventanas', imageUrl: '', featured: false, active: true };

  openModal(isEdit ? 'Editar producto' : 'Nuevo producto', `
    <div class="form-group"><label>Título</label><input class="form-input" name="title" value="${escapeHtml(form.title)}" required></div>
    <div class="form-group"><label>Descripción</label><textarea class="form-textarea" name="description" required>${escapeHtml(form.description)}</textarea></div>
    <div class="form-group"><label>Categoría</label>
      <select class="form-select" name="category">${CATEGORIES.map((c) => `<option ${form.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label>Imagen</label>${imageUploadHtml(form.imageUrl)}</div>
    <div class="form-checkbox-row"><input type="checkbox" name="featured" id="featured" ${form.featured ? 'checked' : ''}><label for="featured">Destacado</label></div>
    <div class="form-checkbox-row"><input type="checkbox" name="active" id="active" ${form.active !== false ? 'checked' : ''}><label for="active">Activo</label></div>
  `, async (overlay) => {
    const title = overlay.querySelector('[name="title"]').value.trim();
    const description = overlay.querySelector('[name="description"]').value.trim();
    if (!title || !description) throw new Error('Título y descripción son obligatorios');

    const data = {
      title,
      description,
      category: overlay.querySelector('[name="category"]').value,
      imageUrl: overlay.querySelector('[name="imageUrl"]').value,
      gallery: form.gallery || [],
      featured: overlay.querySelector('[name="featured"]').checked,
      active: overlay.querySelector('[name="active"]').checked,
      createdAt: form.createdAt || Date.now(),
    };

    if (isEdit) await updateDocument('products', product.id, data);
    else await addDocument('products', data);

    showToast(isEdit ? 'Producto actualizado' : 'Producto creado');
    onDone();
  });

  const upload = document.querySelector('[data-image-upload]');
  if (upload) setupImageUpload(upload, (url) => { document.querySelector('[name="imageUrl"]').value = url; });
}
