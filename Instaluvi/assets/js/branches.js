import { getCollection, addDocument, updateDocument, deleteDocument } from '../../firebase/firestore.js';
import { STATIC_BRANCHES } from './data.js';
import { escapeHtml } from './utils.js';
import { icons } from './icons.js';
import { openModal, confirmDelete, showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function fetchBranches() {
  try {
    const data = await getCollection('branches', 'createdAt', 'asc');
    return data.length ? data : STATIC_BRANCHES;
  } catch {
    return STATIC_BRANCHES;
  }
}

export function renderBranchCard(branch) {
  return `
    <article class="branch-card fade-up">
      <div class="branch-inner">
        <div class="branch-icon">${icons.mapPin}</div>
        <div>
          <h3 class="branch-name">${escapeHtml(branch.name)}</h3>
          <p class="branch-detail">${icons.mapPin.replace('width="18"','width="11"').replace('height="18"','height="11"')}${escapeHtml(branch.address)}</p>
          <p class="branch-detail">${icons.phone}${escapeHtml(branch.phone)}</p>
          <p class="branch-detail">${icons.clock}${escapeHtml(branch.hours)}</p>
          ${branch.mapUrl ? `<a href="${escapeHtml(branch.mapUrl)}" target="_blank" rel="noreferrer" class="branch-map-link">Ver en mapa ${icons.external}</a>` : ''}
        </div>
      </div>
    </article>`;
}

export async function renderBranchesGrid(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const branches = await fetchBranches();
  el.innerHTML = branches.map(renderBranchCard).join('');
}

export async function initBranchesAdmin() {
  const grid = document.getElementById('admin-branches-grid');
  const branches = await fetchBranches();
  renderAdminBranches(grid, branches);
  document.getElementById('btn-add-branch')?.addEventListener('click', () => openBranchModal(null, () => refreshAdmin(grid)));
}

async function refreshAdmin(grid) {
  renderAdminBranches(grid, await fetchBranches());
}

function renderAdminBranches(grid, branches) {
  grid.innerHTML = branches.map((b) => `
    <div class="admin-card">
      <div class="admin-card-body">
        <h3 class="admin-card-title">${escapeHtml(b.name)}</h3>
        <p class="admin-card-desc">${escapeHtml(b.address)}<br>${escapeHtml(b.phone)}</p>
        <div class="admin-card-actions">
          <button class="admin-action-btn edit" data-edit="${b.id}">✏️</button>
          <button class="admin-action-btn delete" data-delete="${b.id}">🗑</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => openBranchModal(branches.find((x) => x.id === btn.dataset.edit), () => refreshAdmin(grid)));
  });
  grid.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      confirmDelete('¿Eliminar esta sucursal?', async () => {
        await deleteDocument('branches', btn.dataset.delete);
        showToast('Sucursal eliminada');
        await refreshAdmin(grid);
      });
    });
  });
}

function openBranchModal(branch, onDone) {
  const form = branch || { name: '', address: '', phone: '', hours: '', mapUrl: '', imageUrl: '' };
  openModal(branch ? 'Editar sucursal' : 'Nueva sucursal', `
    <div class="form-group"><label>Nombre</label><input class="form-input" name="name" value="${escapeHtml(form.name)}" required></div>
    <div class="form-group"><label>Dirección</label><input class="form-input" name="address" value="${escapeHtml(form.address)}" required></div>
    <div class="form-group"><label>Teléfono</label><input class="form-input" name="phone" value="${escapeHtml(form.phone)}" required></div>
    <div class="form-group"><label>Horario</label><input class="form-input" name="hours" value="${escapeHtml(form.hours)}" required></div>
    <div class="form-group"><label>URL del mapa</label><input class="form-input" name="mapUrl" value="${escapeHtml(form.mapUrl || '')}"></div>
    <div class="form-group"><label>Imagen (opcional)</label>${imageUploadHtml(form.imageUrl || '')}</div>
  `, async (overlay) => {
    const data = {
      name: overlay.querySelector('[name="name"]').value.trim(),
      address: overlay.querySelector('[name="address"]').value.trim(),
      phone: overlay.querySelector('[name="phone"]').value.trim(),
      hours: overlay.querySelector('[name="hours"]').value.trim(),
      mapUrl: overlay.querySelector('[name="mapUrl"]').value.trim(),
      imageUrl: overlay.querySelector('[name="imageUrl"]').value,
      createdAt: form.createdAt || Date.now(),
    };
    if (!data.name || !data.address) throw new Error('Nombre y dirección son obligatorios');
    if (branch) await updateDocument('branches', branch.id, data);
    else await addDocument('branches', data);
    showToast(branch ? 'Sucursal actualizada' : 'Sucursal creada');
    onDone();
  });
  setupImageUpload(document.querySelector('[data-image-upload]'), (url) => { document.querySelector('[name="imageUrl"]').value = url; });
}
