import { validInvoices, type Invoice } from './model';
import { seed } from './seed';
export const DATA_KEY = 'meridian-dashboard:data:v1';
export const THEME_KEY = 'meridian-dashboard:theme';
export type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
export type Loaded = { rows: Invoice[]; warning: string; writable: boolean };
export function browserStorage(): StoragePort | undefined {
  try { return window.localStorage; } catch { return undefined; }
}
export function loadInvoices(storage?: StoragePort): Loaded {
  const fallback = () => seed.map(r => ({...r}));
  if (!storage) return { rows: fallback(), warning: 'Browser storage is unavailable. Changes will be lost on reload.', writable: false };
  try {
    const text = storage.getItem(DATA_KEY);
    if (text === null) return { rows: fallback(), warning: '', writable: true };
    const value = JSON.parse(text);
    if (value?.version !== 1 || !validInvoices(value.invoices)) throw new Error('Invalid snapshot');
    return { rows: value.invoices, warning: '', writable: true };
  } catch {
    return { rows: fallback(), warning: 'Saved data could not be loaded. Sample data is shown in memory. Reset demo data to replace the saved snapshot.', writable: false };
  }
}
export function saveInvoices(storage: StoragePort | undefined, rows: Invoice[]) {
  if (!validInvoices(rows)) return 'Invalid invoice data was not saved.';
  try {
    if (!storage) throw new Error('Storage unavailable');
    storage.setItem(DATA_KEY, JSON.stringify({version:1, invoices:rows}));
    return '';
  } catch { return 'Changes are only in memory. Browser storage could not save them; they will be lost on reload.'; }
}
export function loadTheme(storage?: StoragePort): 'light' | 'dark' {
  try {
    const value = storage?.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch { /* Use the system preference when storage is blocked. */ }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
