// ✅ صف آفلاین نقاط GPS راننده (IndexedDB مشترک اپ راننده)
import { STORES, withStore } from './driverDb';

const STORE = STORES.gps.name;

export const enqueueGps = (item) => withStore(STORE, 'readwrite', (store) => store.put(item));

export const listGps = async () => (await withStore(STORE, 'readonly', (store) => store.getAll())) ?? [];

export const removeGps = (clientPointId) => withStore(STORE, 'readwrite', (store) => store.delete(clientPointId));

export const countGps = async () => (await withStore(STORE, 'readonly', (store) => store.count())) ?? 0;
