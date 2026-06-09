export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

export function formatDate(timestamp) {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleDateString('es-SV', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function resolvePath(relativePath) {
  const depth = (window.location.pathname.match(/\//g) || []).length - 1;
  const prefix = depth > 1 ? '../'.repeat(depth - 1) : depth === 1 ? '' : '';
  if (relativePath.startsWith('assets/') || relativePath.startsWith('firebase/')) {
    return `${prefix}${relativePath}`;
  }
  return relativePath;
}

export function assetUrl(path) {
  if (path.startsWith('http')) return path;
  return resolvePath(path);
}
