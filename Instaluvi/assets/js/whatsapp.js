import { getSettings } from '../../firebase/firestore.js';
import { DEFAULT_SETTINGS } from './data.js';

let cachedSettings = null;

export async function loadSettings() {
  try {
    const data = await getSettings();
    cachedSettings = { ...DEFAULT_SETTINGS, ...data };
  } catch {
    cachedSettings = { ...DEFAULT_SETTINGS };
  }
  return cachedSettings;
}

export function getWhatsAppNumber() {
  return (cachedSettings || DEFAULT_SETTINGS).whatsapp;
}

export function getWhatsAppUrl(text = '') {
  const num = getWhatsAppNumber();
  const base = `https://wa.me/${num}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function applyWhatsAppLinks() {
  const url = getWhatsAppUrl();
  document.querySelectorAll('[data-whatsapp]').forEach((el) => {
    const text = el.dataset.whatsappText || '';
    el.href = getWhatsAppUrl(text);
    if (el.tagName === 'A') {
      el.target = '_blank';
      el.rel = 'noreferrer';
    }
  });
  const float = document.getElementById('whatsapp-float');
  if (float) float.href = url;
}

export function getSocialLinks() {
  const s = cachedSettings || DEFAULT_SETTINGS;
  return { facebook: s.facebook, instagram: s.instagram };
}
