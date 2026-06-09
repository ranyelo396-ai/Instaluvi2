import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  orderBy,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { db } from './firebase-config.js';

export async function getCollection(name, orderField = 'createdAt', direction = 'desc') {
  const q = query(collection(db, name), orderBy(orderField, direction));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getDocument(collectionName, id) {
  const snapshot = await getDoc(doc(db, collectionName, id));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

export async function addDocument(collectionName, data) {
  const ref = await addDoc(collection(db, collectionName), data);
  return ref.id;
}

export async function updateDocument(collectionName, id, data) {
  await updateDoc(doc(db, collectionName, id), data);
}

export async function deleteDocument(collectionName, id) {
  await deleteDoc(doc(db, collectionName, id));
}

export async function getSettings() {
  const snapshot = await getDoc(doc(db, 'settings', 'general'));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveSettings(data) {
  await setDoc(doc(db, 'settings', 'general'), data, { merge: true });
}
