import { getSettings, saveSettings } from '../../firebase/firestore.js';
import { DEFAULT_SETTINGS } from './data.js';
import { showToast, imageUploadHtml, setupImageUpload } from './admin-ui.js';

export async function loadSiteSettings() {
  try {
    const data = await getSettings();
    return { ...DEFAULT_SETTINGS, ...data };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function initSettingsAdmin() {
  const settings = await loadSiteSettings();
  const form = document.getElementById('settings-form');
  if (!form) return;

  form.whatsapp.value = settings.whatsapp || '';
  form.facebook.value = settings.facebook || '';
  form.instagram.value = settings.instagram || '';
  form.heroTitle.value = settings.heroTitle || '';
  form.heroSubtitle.value = settings.heroSubtitle || '';
  form.querySelector('[name="heroImageUrl"]').value = settings.heroImageUrl || '';
  form.querySelector('[name="logoUrl"]').value = settings.logoUrl || '';

  const heroUpload = document.getElementById('hero-image-upload');
  if (heroUpload) {
    setupImageUpload(heroUpload, (url) => { form.querySelector('[name="heroImageUrl"]').value = url; });
    if (settings.heroImageUrl) heroUpload.querySelector('.upload-preview').innerHTML = `<img src="${settings.heroImageUrl}" alt="">`;
  }

  const logoUpload = document.getElementById('logo-upload');
  if (logoUpload) {
    setupImageUpload(logoUpload, (url) => { form.querySelector('[name="logoUrl"]').value = url; });
    if (settings.logoUrl) logoUpload.querySelector('.upload-preview').innerHTML = `<img src="${settings.logoUrl}" alt="">`;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    try {
      await saveSettings({
        whatsapp: form.whatsapp.value.trim(),
        facebook: form.facebook.value.trim(),
        instagram: form.instagram.value.trim(),
        heroTitle: form.heroTitle.value.trim(),
        heroSubtitle: form.heroSubtitle.value.trim(),
        heroImageUrl: form.querySelector('[name="heroImageUrl"]').value,
        logoUrl: form.querySelector('[name="logoUrl"]').value,
      });
      showToast('Configuración guardada');
    } catch (err) {
      showToast(err.message || 'Error al guardar', 'error');
    } finally {
      btn.disabled = false;
    }
  });
}
