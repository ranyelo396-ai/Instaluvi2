import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyAzVd6uF_Rn_ZRSZj7mhJPjnZ9Che9G6pg',
  authDomain: 'instaluvi-3ef4c.firebaseapp.com',
  projectId: 'instaluvi-3ef4c',
  storageBucket: 'instaluvi-3ef4c.firebasestorage.app',
  messagingSenderId: '876854578596',
  appId: '1:876854578596:web:29f94d02183c5ab053c531',
  measurementId: 'G-554P35E1S6',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
