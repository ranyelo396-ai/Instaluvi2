import { fetchAllProducts } from './products.js';
import { fetchGallery } from './gallery.js';
import { fetchBranches } from './branches.js';
import { fetchPromotions } from './promotions.js';
import { fetchAllNews } from './news.js';

export async function initDashboard() {
  const [products, gallery, branches, promotions, news] = await Promise.all([
    fetchAllProducts(),
    fetchGallery(),
    fetchBranches(),
    fetchPromotions(false),
    fetchAllNews(),
  ]);

  const stats = [
    { label: 'Productos', value: products.length },
    { label: 'Galería', value: gallery.length },
    { label: 'Sucursales', value: branches.length },
    { label: 'Promociones', value: promotions.length },
    { label: 'Novedades', value: news.length },
  ];

  document.getElementById('admin-stats').innerHTML = stats.map((s) => `
    <div class="admin-stat-card">
      <div class="label">${s.label}</div>
      <div class="value">${s.value}</div>
    </div>
  `).join('');
}
