import { AS_OF, clients } from './seed';

export type Invoice = {
  id: string; clientId: string; issuedOn: string; dueOn: string;
  amountCents: number; receivedCents: number; state: 'draft' | 'issued';
};
export type Status = 'Draft' | 'Paid' | 'Open' | 'Overdue';
export const statuses: Status[] = ['Draft', 'Open', 'Overdue', 'Paid'];
export const clientName = (id: string) => clients.find(c => c.id === id)?.name ?? 'Unknown client';
export const money = (cents: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(cents / 100);
export const dateLabel = (date: string) => new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > '2100-12-31') return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
export function parseAmount(value: string): number | null {
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value.trim())) return null;
  const [whole, fraction = ''] = value.trim().split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return cents > 0 && cents <= 1_000_000_000 ? cents : null;
}
export function statusOf(row: Invoice, asOf = AS_OF): Status {
  return row.state === 'draft' ? 'Draft' : row.receivedCents === row.amountCents ? 'Paid' : row.dueOn < asOf ? 'Overdue' : 'Open';
}
export type FormValues = { clientId: string; amount: string; issuedOn: string; dueOn: string };
export function validateForm(value: FormValues, existing?: Invoice) {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (!clients.some(c => c.id === value.clientId)) errors.clientId = 'Choose a fictional client.';
  const cents = parseAmount(value.amount);
  if (cents === null) errors.amount = 'Enter A$0.01 to A$10,000,000 with up to two decimal places.';
  else if (cents < (existing?.receivedCents ?? 0)) errors.amount = 'Amount cannot be less than the amount already received.';
  if (!validDate(value.issuedOn)) errors.issuedOn = 'Enter a valid issue date from 1900 to 2100.';
  if (!validDate(value.dueOn)) errors.dueOn = 'Enter a valid due date from 1900 to 2100.';
  else if (!errors.issuedOn && value.dueOn < value.issuedOn) errors.dueOn = 'Due date must be on or after the issue date.';
  return errors;
}
export function validInvoices(value: unknown): value is Invoice[] {
  if (!Array.isArray(value) || value.length > 10000) return false;
  const ids = new Set<string>();
  return value.every(row => {
    if (!row || typeof row !== 'object') return false;
    const {id, clientId, issuedOn, dueOn, amountCents, receivedCents, state} = row;
    if (typeof id !== 'string' || !/^INV-[A-Za-z0-9-]{1,80}$/.test(id) || ids.has(id)) return false;
    ids.add(id);
    return clients.some(c => c.id === clientId) && typeof issuedOn === 'string' && validDate(issuedOn)
      && typeof dueOn === 'string' && validDate(dueOn) && dueOn >= issuedOn
      && Number.isSafeInteger(amountCents) && amountCents > 0 && amountCents <= 1_000_000_000
      && Number.isSafeInteger(receivedCents) && receivedCents >= 0 && receivedCents <= amountCents
      && (state === 'draft' ? receivedCents === 0 : state === 'issued');
  });
}
export function summary(rows: Invoice[]) {
  const issued = rows.filter(r => r.state === 'issued');
  const billed = issued.reduce((s,r) => s + r.amountCents, 0);
  const received = issued.reduce((s,r) => s + r.receivedCents, 0);
  const overdue = issued.filter(r => statusOf(r) === 'Overdue');
  return { billed, received, outstanding: billed - received,
    overdue: overdue.reduce((s,r) => s + r.amountCents - r.receivedCents, 0), overdueCount: overdue.length };
}
export const inPeriod = (row: Invoice) => row.issuedOn >= '2026-06-01' && row.issuedOn <= AS_OF;
export function monthly(rows: Invoice[]) {
  return ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((month, i) => ({ month,
    ...summary(rows.filter(r => r.issuedOn.startsWith(`2026-${String(i + 6).padStart(2, '0')}`))) }));
}
export type Query = { q: string; status: string; sort: 'id' | 'client' | 'dueOn' | 'amountCents'; order: 'asc' | 'desc'; page: number; pageSize: number };
export function readQuery(params: URLSearchParams): Query {
  const sorts = ['id','client','dueOn','amountCents'];
  const page = Number(params.get('page'));
  const size = Number(params.get('pageSize'));
  return { q: (params.get('q') ?? '').slice(0,200), status: statuses.includes(params.get('status') as Status) ? params.get('status')! : 'All',
    sort: sorts.includes(params.get('sort') ?? '') ? params.get('sort') as Query['sort'] : 'dueOn',
    order: params.get('order') === 'asc' ? 'asc' : 'desc', page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    pageSize: [5,10,25].includes(size) ? size : 5 };
}
export function selectInvoices(rows: Invoice[], query: Query) {
  const filtered = rows.filter(r => (query.status === 'All' || statusOf(r) === query.status)
    && `${r.id} ${clientName(r.clientId)}`.toLowerCase().includes(query.q.trim().toLowerCase()));
  filtered.sort((a,b) => {
    const x = query.sort === 'client' ? clientName(a.clientId) : a[query.sort];
    const y = query.sort === 'client' ? clientName(b.clientId) : b[query.sort];
    const result = typeof x === 'number' && typeof y === 'number' ? x-y : String(x).localeCompare(String(y), 'en-AU', {numeric:true});
    return (result * (query.order === 'asc' ? 1 : -1)) || a.id.localeCompare(b.id, 'en-AU', {numeric:true});
  });
  const pages = Math.max(1, Math.ceil(filtered.length / query.pageSize));
  const page = Math.min(query.page, pages);
  return { rows: filtered.slice((page-1)*query.pageSize,page*query.pageSize), count: filtered.length, pages, page };
}
export type Action = { type: 'save'; invoice: Invoice } | { type: 'delete'; id: string } | { type: 'restore'; invoice: Invoice } | { type: 'reset'; rows: Invoice[] };
export function invoiceReducer(rows: Invoice[], action: Action): Invoice[] {
  if (action.type === 'reset') return validInvoices(action.rows) ? action.rows.map(r=>({...r})) : rows;
  if (action.type === 'delete') return rows.filter(r => r.id !== action.id || r.state !== 'draft');
  const invoice = action.invoice;
  const old = rows.find(r => r.id === invoice.id);
  if (action.type === 'restore' && old) return rows;
  if (old && (old.receivedCents !== invoice.receivedCents || (old.state === 'issued' && invoice.state === 'draft'))) return rows;
  const next = old ? rows.map(r => r.id === invoice.id ? invoice : r) : [...rows, invoice];
  return validInvoices(next) ? next : rows;
}
