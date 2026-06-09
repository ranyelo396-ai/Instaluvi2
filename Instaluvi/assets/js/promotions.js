import { getCollection, addDocument, updateDocument, deleteDocument } from '../../firebase/firestore.js';
import { escapeHtml, formatDate } from './utils.js';
import { openModal, confirmDelete, showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function fetchPromotions(activeOnly = true) {
  try {
    const data = await getCollection('promotions');
    if (!activeOnly) return data;
    const now = Date.now();
    return data.filter((p) => p.active && p.startDate <= now && p.endDate >= now);
  } catch {
    return [];
  }
}

export function renderPromoCard(promo) {
  return `
    <article class="promo-card fade-up">
      ${promo.imageUrl ? `<div class="promo-card-image"><img src="${escapeHtml(promo.imageUrl)}" alt="${escapeHtml(promo.title)}" loading="lazy"></div>` : ''}
      <div class="promo-card-body">
        <h3 class="promo-card-title">${escapeHtml(promo.title)}</h3>
        <p class="promo-card-desc">${escapeHtml(promo.description)}</p>
        <p class="promo-card-dates">${formatDate(promo.startDate)} — ${formatDate(promo.endDate)}</p>
      </div>
    </article>`;
}

export async function renderPromotionsGrid(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const promos = await fetchPromotions(true);
  el.innerHTML = promos.length
    ? promos.map(renderPromoCard).join('')
    : '<p class="text-center" style="color:var(--muted-foreground);grid-column:1/-1">No hay promociones activas en este momento.</p>';
}

export async function initPromotionsAdmin() {
  const grid = document.getElementById('admin-promotions-grid');
  const items = await fetchPromotions(false);
  renderAdminPromotions(grid, items);
  document.getElementById('btn-add-promo')?.addEventListener('click', () => openPromoModal(null, () => refreshAdmin(grid)));
}

async function refreshAdmin(grid) {
  renderAdminPromotions(grid, await fetchPromotions(false));
}

function renderAdminPromotions(grid, items) {
  grid.innerHTML = items.length ? items.map((p) => `
    <div class="admin-card ${p.active ? '' : 'inactive'}">
      ${p.imageUrl ? `<div class="admin-card-image"><img src="${escapeHtml(p.imageUrl)}" alt=""></div>` : ''}
      <div class="admin-card-body">
        <h3 class="admin-card-title">${escapeHtml(p.title)}</h3>
        <p class="admin-card-desc">${escapeHtml(p.description)}</p>
        <span class="admin-badge ${p.active ? 'active' : 'inactive'}">${p.active ? 'Activa' : 'Inactiva'}</span>
        <div class="admin-card-actions" style="margin-top:0.75rem">
          <button class="admin-action-btn edit" data-edit="${p.id}">✏️</button>
          <button class="admin-action-btn delete" data-delete="${p.id}">🗑</button>
        </div>
      </div>
    </div>
  `).join('') : '<p style="color:#6b7280">No hay promociones. Crea la primera.</p>';

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => openPromoModal(items.find((x) => x.id === btn.dataset.edit), () => refreshAdmin(grid)));
  });
  grid.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      confirmDelete('¿Eliminar esta promoción?', async () => {
        await deleteDocument('promotions', btn.dataset.delete);
        showToast('Promoción eliminada');
        await refreshAdmin(grid);
      });
    });
  });
}

function openPromoModal(item, onDone) {
  const form = item || { title: '', description: '', imageUrl: '', startDate: Date.now(), endDate: Date.now() + 86400000 * 30, active: true };
  const startVal = new Date(form.startDate).toISOString().slice(0, 10);
  const endVal = new Date(form.endDate).toISOString().slice(0, 10);

  openModal(item ? 'Editar promoción' : 'Nueva promoción', `
    <div class="form-group"><label>Título</label><input class="form-input" name="title" value="${escapeHtml(form.title)}" required></div>
    <div class="form-group"><label>Descripción</label><textarea class="form-textarea" name="description" required>${escapeHtml(form.description)}</textarea></div>
    <div class="form-group"><label>Inicio</label><input class="form-input" type="date" name="startDate" value="${startVal}" required></div>
    <div class="form-group"><label>Fin</label><input class="form-input" type="date" name="endDate" value="${endVal}" required></div>
    <div class="form-group"><label>Imagen</label>${imageUploadHtml(form.imageUrl || '')}</div>
    <div class="form-checkbox-row"><input type="checkbox" name="active" id="promo-active" ${form.active !== false ? 'checked' : ''}><label for="promo-active">Activa</label></div>
  `, async (overlay) => {
    const data = {
      title: overlay.querySelector('[name="title"]').value.trim(),
      description: overlay.querySelector('[name="description"]').value.trim(),
      imageUrl: overlay.querySelector('[name="imageUrl"]').value,
      startDate: new Date(overlay.querySelector('[name="startDate"]').value).getTime(),
      endDate: new Date(overlay.querySelector('[name="endDate"]').value).getTime(),
      active: overlay.querySelector('[name="active"]').checked,
      createdAt: form.createdAt || Date.now(),
    };
    if (!data.title || !data.description) throw new Error('Título y descripción son obligatorios');
    if (item) await updateDocument('promotions', item.id, data);
    else await addDocument('promotions', data);
    showToast(item ? 'Promoción actualizada' : 'Promoción creada');
    onDone();
  });
  setupImageUpload(document.querySelector('[data-image-upload]'), (url) => { document.querySelector('[name="imageUrl"]').value = url; });
}
