// ✅ صف آفلاین سوخت‌گیری راننده. هر مورد شناسه‌ی درخواست خودش را دارد (سرور تکرار را تشخیص می‌دهد)
// و شناسه‌ی کاربر ثبت‌کننده؛ فقط موارد همان کاربر ارسال می‌شود (خروج خودکار بی‌فعالیتی صف را پاک نمی‌کند).
import { STORES, withStore } from './driverDb';

const STORE = STORES.fuel.name;

export const enqueueFuel = (item) => withStore(STORE, 'readwrite', (store) => store.put(item));

export const listFuel = async () => (await withStore(STORE, 'readonly', (store) => store.getAll())) ?? [];

export const removeFuel = (clientRequestId) => withStore(STORE, 'readwrite', (store) => store.delete(clientRequestId));

export const countFuel = async () => (await withStore(STORE, 'readonly', (store) => store.count())) ?? 0;
