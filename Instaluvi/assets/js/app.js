export function initAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '-40px' }
  );

  document.querySelectorAll('.fade-up, .fade-left, .fade-right, .fade-in, .stagger-children').forEach((el) => {
    observer.observe(el);
  });
}

export function initCounters() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = target / (2000 / 16);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            el.textContent = target + suffix;
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current) + suffix;
          }
        }, 16);
        observer.unobserve(el);
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll('[data-counter]').forEach((el) => observer.observe(el));
}

export function initGalleryTabs(containerId, gridId) {
  const container = document.getElementById(containerId);
  const grid = document.getElementById(gridId);
  if (!container || !grid) return;

  const items = [...grid.querySelectorAll('.gallery-item')];

  container.addEventListener('click', (e) => {
    const tab = e.target.closest('.gallery-tab');
    if (!tab) return;

    container.querySelectorAll('.gallery-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');

    const category = tab.dataset.tab;
    items.forEach((item) => {
      const match = category === 'Todos' || item.dataset.category === category;
      item.style.display = match ? '' : 'none';
    });
  });
}

export function initLightbox() {
  let overlay = null;

  const close = () => {
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
  };

  document.addEventListener('click', (e) => {
    const item = e.target.closest('[data-lightbox]');
    if (!item) return;

    const src = item.dataset.lightbox || item.querySelector('img')?.src;
    if (!src) return;

    close();
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.innerHTML = `
      <img src="${src}" alt="">
      <button class="lightbox-close" aria-label="Cerrar">&times;</button>
    `;
    overlay.addEventListener('click', close);
    overlay.querySelector('.lightbox-close').addEventListener('click', (ev) => {
      ev.stopPropagation();
      close();
    });
    document.body.appendChild(overlay);
  });
}
