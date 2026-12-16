// ✅ صف آفلاین بارنامه‌ی راننده (همان الگوی سوخت‌گیری). عکس بارنامه (Blob) هم کنار مورد نگه داشته می‌شود
// تا پس از ثبت، به بارنامه پیوست شود.
import { STORES, withStore } from './driverDb';

const STORE = STORES.waybills.name;

export const enqueueWaybill = (item) => withStore(STORE, 'readwrite', (store) => store.put(item));

export const listWaybills = async () => (await withStore(STORE, 'readonly', (store) => store.getAll())) ?? [];

export const removeWaybill = (clientRequestId) => withStore(STORE, 'readwrite', (store) => store.delete(clientRequestId));
