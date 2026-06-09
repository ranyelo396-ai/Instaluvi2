import { logEvent } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js';
import { analytics } from './firebase-config.js';

export function trackEvent(name, params = {}) {
  if (analytics) logEvent(analytics, name, params);
}

export function trackPageView(pageName) {
  trackEvent('page_view', { page_title: pageName });
}
