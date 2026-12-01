import { describe, expect, it } from 'vitest';
import { seed } from './seed';
import { inPeriod, invoiceReducer, monthly, parseAmount, readQuery, selectInvoices, statusOf, summary, validDate, validInvoices, validateForm } from './model';
import { DATA_KEY, loadInvoices, saveInvoices, type StoragePort } from './storage';

describe('money and dates',()=>{
  it.each([['0.01',1],['1.10',110],['8.29',829],['10000000',1000000000],[' 12.3 ',1230]])('parses exact cents from %s',(text,cents)=>expect(parseAmount(text)).toBe(cents));
  it.each(['0','-1','1.001','NaN','Infinity','1e4','10000000.01','1,000',''])('rejects invalid money %s',text=>expect(parseAmount(text)).toBeNull());
  it('rejects rolled dates and accepts leap dates',()=>{expect(validDate('2026-02-30')).toBe(false);expect(validDate('2028-02-29')).toBe(true);expect(validDate('x')).toBe(false);expect(validDate('1800-01-01')).toBe(false);});
  it('validates client, paid lower bound and date order',()=>{
    const row=seed[5];const errors=validateForm({clientId:'missing',amount:'1',issuedOn:'2026-12-02',dueOn:'2026-12-01'},row);
    expect(Object.keys(errors)).toEqual(['clientId','amount','dueOn']);
    expect(validateForm({clientId:row.clientId,amount:'bad',issuedOn:'bad',dueOn:'bad'})).toHaveProperty('issuedOn');
  });
});
describe('invoice status and totals',()=>{
  it('reconciles approved seed and chart cohorts',()=>{
    expect(summary(seed)).toEqual({billed:8560000,received:6030000,outstanding:2530000,overdue:1340000,overdueCount:3});
    const months=monthly(seed);expect(months.reduce((s,m)=>s+m.billed,0)).toBe(summary(seed).billed);
    expect(months.reduce((s,m)=>s+m.received,0)).toBe(summary(seed).received);
  });
  it('handles partial payment and due date boundary',()=>{
    expect(statusOf(seed[5])).toBe('Overdue');expect(statusOf(seed[0])).toBe('Paid');expect(statusOf(seed[12])).toBe('Draft');
    const row={...seed[11],dueOn:'2026-11-30'};expect(statusOf(row)).toBe('Open');expect(statusOf(row,'2026-12-01')).toBe('Overdue');
  });
  it('updates metrics and excludes out-of-period or draft values',()=>{
    const draft={...seed[12],state:'issued' as const};const rows=invoiceReducer(seed,{type:'save',invoice:draft});
    expect(summary(rows).billed).toBe(summary(seed).billed+draft.amountCents);
    const future={...draft,id:'INV-future',issuedOn:'2026-12-01',dueOn:'2026-12-10'};
    expect(inPeriod(future)).toBe(false);expect(summary([...rows,future].filter(inPeriod))).toEqual(summary(rows));
    expect(summary([])).toEqual({billed:0,received:0,outstanding:0,overdue:0,overdueCount:0});
  });
});
describe('register pipeline',()=>{
  it('combines search, status, numeric sort and pagination without mutation',()=>{
    const before=JSON.stringify(seed);const q=readQuery(new URLSearchParams('q=  MORROW  &status=Overdue'));
    expect(selectInvoices(seed,q).rows.map(r=>r.id)).toEqual(['INV-806']);
    const ordered=selectInvoices(seed,{...q,q:'',status:'All',sort:'amountCents',order:'asc',pageSize:25});
    expect(ordered.rows[0].amountCents).toBe(250000);expect(ordered.rows.at(-1)?.amountCents).toBe(1120000);
    expect(JSON.stringify(seed)).toBe(before);
  });
  it('normalises untrusted query parameters',()=>{
    expect(readQuery(new URLSearchParams('status=Bad&sort=bad&order=bad&page=-4&pageSize=0'))).toMatchObject({status:'All',sort:'dueOn',order:'desc',page:1,pageSize:5});
    expect(readQuery(new URLSearchParams('page=Infinity')).page).toBe(1);
  });
  it('clamps pages after deletion and handles empty results',()=>{
    const q=readQuery(new URLSearchParams('page=99'));expect(selectInvoices(seed,q).page).toBe(3);
    expect(selectInvoices(seed,{...q,q:'absent'})).toMatchObject({page:1,pages:1,count:0,rows:[]});
  });
  it('sorts client names and IDs with deterministic ties',()=>{
    for(const sort of ['id','client','dueOn'] as const) {
      const q={...readQuery(new URLSearchParams()),sort,order:'asc' as const,pageSize:25};
      const a=selectInvoices(seed,q);expect(a.rows).toHaveLength(14);expect(a.rows).toEqual(selectInvoices([...seed].reverse(),q).rows);
    }
  });
});
describe('safe CRUD boundary',()=>{
  it('creates, edits, deletes and restores drafts',()=>{
    const draft={...seed[12],id:'INV-new'};const added=invoiceReducer(seed,{type:'save',invoice:draft});expect(added).toHaveLength(15);
    const edited=invoiceReducer(added,{type:'save',invoice:{...draft,amountCents:12345}});expect(edited.at(-1)?.amountCents).toBe(12345);
    const removed=invoiceReducer(edited,{type:'delete',id:draft.id});expect(removed).toHaveLength(14);
    expect(invoiceReducer(removed,{type:'restore',invoice:draft})).toHaveLength(15);
    expect(invoiceReducer(added,{type:'restore',invoice:draft})).toBe(added);
  });
  it('protects issued records and fixed payment values',()=>{
    expect(invoiceReducer(seed,{type:'delete',id:seed[0].id})).toEqual(seed);
    expect(invoiceReducer(seed,{type:'save',invoice:{...seed[0],state:'draft'}})).toBe(seed);
    expect(invoiceReducer(seed,{type:'save',invoice:{...seed[0],receivedCents:0}})).toBe(seed);
    expect(invoiceReducer(seed,{type:'save',invoice:{...seed[0],amountCents:1}})).toBe(seed);
  });
  it('rejects bad snapshots at the trust boundary',()=>{
    expect(validInvoices(seed)).toBe(true);expect(validInvoices([])).toBe(true);
    for(const value of [null,{},[null],[...seed,seed[0]],[{...seed[0],amountCents:0.1}],[{...seed[0],receivedCents:-1}],[{...seed[0],clientId:'bad'}],[{...seed[0],state:'unknown'}],[{...seed[0],dueOn:'2026-02-30'}],[{...seed[0],id:'<script>'}]])expect(validInvoices(value)).toBe(false);
    expect(invoiceReducer(seed,{type:'reset',rows:[{...seed[0],amountCents:-1}]})).toBe(seed);
  });
});
describe('persistent demo data',()=>{
  const memory=()=>{const map=new Map<string,string>();return {getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};};
  it('loads seed only on first visit and keeps a valid empty dataset',()=>{
    const store=memory();expect(loadInvoices(store).rows).toEqual(seed);expect(saveInvoices(store,[])).toBe('');expect(loadInvoices(store).rows).toEqual([]);
  });
  it('round-trips edits, deletion and reset',()=>{
    const store=memory();const rows=invoiceReducer(seed,{type:'delete',id:seed[12].id});saveInvoices(store,rows);expect(loadInvoices(store).rows).toEqual(rows);
    saveInvoices(store,seed);expect(loadInvoices(store).rows).toEqual(seed);
  });
  it('does not overwrite corrupt or future data',()=>{
    const store=memory();for(const text of ['{bad','null',JSON.stringify({version:2,invoices:seed}),JSON.stringify({version:1,invoices:[seed[0],seed[0]]})]) {
      store.setItem(DATA_KEY,text);expect(loadInvoices(store)).toMatchObject({writable:false,rows:seed});expect(store.getItem(DATA_KEY)).toBe(text);
    }
  });
  it('handles blocked reads and writes, missing storage and bad outgoing data',()=>{
    const blocked:StoragePort={getItem:()=>{throw Error();},setItem:()=>{throw Error();}};
    expect(loadInvoices(blocked).writable).toBe(false);expect(loadInvoices().warning).toContain('unavailable');
    expect(saveInvoices(blocked,seed)).toContain('only in memory');expect(saveInvoices(undefined,seed)).toContain('only in memory');
    expect(saveInvoices(memory(),[{...seed[0],amountCents:-1}])).toContain('Invalid');
  });
});
