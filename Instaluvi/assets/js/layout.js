import { icons } from './icons.js';
import { loadSettings, applyWhatsAppLinks, getSocialLinks } from './whatsapp.js';

const NAV_ITEMS = [
  { label: 'Inicio', href: 'index.html', id: 'inicio' },
  { label: 'Nosotros', href: 'index.html#nosotros', id: 'nosotros' },
  { label: 'Productos', href: 'productos.html', id: 'productos' },
  { label: 'Proyectos', href: 'galeria.html', id: 'galeria' },
  { label: 'Sucursales', href: 'sucursales.html', id: 'sucursales' },
  { label: 'Promociones', href: 'promociones.html', id: 'promociones' },
  { label: 'Contacto', href: 'contacto.html', id: 'contacto' },
];

const MOBILE_NAV = [
  { label: 'Inicio', href: 'index.html', icon: icons.home, id: 'inicio' },
  { label: 'Productos', href: 'productos.html', icon: icons.grid, id: 'productos' },
  { label: 'Galería', href: 'galeria.html', icon: icons.image, id: 'galeria' },
  { label: 'Sucursales', href: 'sucursales.html', icon: icons.mapPin, id: 'sucursales' },
  { label: 'Contacto', href: 'contacto.html', icon: icons.mail, id: 'contacto' },
];

function prefix(path) {
  const inSubfolder = window.location.pathname.includes('/admin/');
  return inSubfolder ? `../${path}` : path;
}

export function renderHeader(activeNav = '') {
  const navLinks = NAV_ITEMS.map(
    (item) => `<a href="${prefix(item.href)}" class="${activeNav === item.id ? 'active' : ''}">${item.label}</a>`
  ).join('');

  return `
    <header class="site-header" id="site-header">
      <div class="header-inner">
        <a href="${prefix('index.html')}" class="logo">
          <span class="logo-main">INSTALUVI</span>
          <span class="logo-sub">Especialistas en PVC</span>
        </a>
        <nav class="site-nav">${navLinks}</nav>
        <div class="header-cta">
          <a href="#" data-whatsapp class="btn-header">Cotizar Ahora</a>
        </div>
      </div>
    </header>`;
}

export function renderFooter() {
  const social = getSocialLinks();
  return `
    <footer class="site-footer" id="contacto">
      <div class="instaluvi-container">
        <div class="footer-grid">
          <div class="footer-brand">
            <h3>INSTALUVI</h3>
            <p class="sub">Especialistas en PVC</p>
            <p class="desc">Transformando hogares y negocios en El Salvador con soluciones de PVC de la más alta calidad y durabilidad.</p>
          </div>
          <div class="footer-col">
            <h4>Enlaces Rápidos</h4>
            <ul>
              <li><a href="${prefix('index.html')}">Inicio</a></li>
              <li><a href="${prefix('index.html#nosotros')}">Nosotros</a></li>
              <li><a href="${prefix('productos.html')}">Productos</a></li>
              <li><a href="${prefix('galeria.html')}">Proyectos</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Contacto</h4>
            <ul>
              <li>Teléfono: +503 6070-7582</li>
              <li>El Salvador</li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Síguenos</h4>
            <div class="footer-social">
              <a href="${social.facebook}" target="_blank" rel="noreferrer">${icons.facebook}</a>
              <a href="${social.instagram}" target="_blank" rel="noreferrer">${icons.instagram}</a>
              <a href="#" data-whatsapp>${icons.whatsapp}</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} INSTALUVI. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>`;
}

export function renderMobileNav(activeNav = '') {
  const links = MOBILE_NAV.map(
    (item) => `<a href="${prefix(item.href)}" class="${activeNav === item.id ? 'active' : ''}">${item.icon}<span>${item.label}</span></a>`
  ).join('');
  return `<nav class="mobile-nav"><div class="mobile-nav-inner">${links}</div></nav>`;
}

export function renderWhatsAppFloat() {
  return `<a href="#" id="whatsapp-float" class="whatsapp-float" data-whatsapp aria-label="Contactar por WhatsApp">${icons.whatsapp.replace('width="17"','width="28"').replace('height="17"','height="28"')}</a>`;
}

export async function initLayout({ activeNav = '', transparentHeader = true } = {}) {
  await loadSettings();
  document.body.classList.add('has-mobile-nav');

  const headerEl = document.getElementById('site-header');
  if (headerEl) headerEl.outerHTML = renderHeader(activeNav);

  const footerEl = document.getElementById('site-footer');
  if (footerEl) footerEl.outerHTML = renderFooter();

  const mobileEl = document.getElementById('mobile-nav');
  if (mobileEl) mobileEl.outerHTML = renderMobileNav(activeNav);

  const waEl = document.getElementById('whatsapp-float');
  if (waEl) waEl.outerHTML = renderWhatsAppFloat();

  applyWhatsAppLinks();

  const header = document.getElementById('site-header');
  if (header && transparentHeader) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    onScroll();
  } else if (header) {
    header.classList.add('scrolled');
  }
}
