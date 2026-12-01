import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Badge, Button, FormField, Select } from '../components';
import { useWorkspace } from './context';
import { clientName, dateLabel, money, readQuery, selectInvoices, statuses, statusOf, type Query } from './model';
export function InvoiceRegister() {
  const {rows} = useWorkspace();
  const [params,setParams] = useSearchParams();
  const query = readQuery(params);
  const result = selectInvoices(rows,query);
  const serialized = params.toString();
  useEffect(()=>{
    if (query.page!==result.page) { const next=new URLSearchParams(serialized); next.set('page',String(result.page)); setParams(next,{replace:true}); }
  },[query.page,result.page,serialized,setParams]);
  function update(patch: Partial<Query>) {
    const next={...query,page:1,...patch};
    setParams(new URLSearchParams(Object.entries(next).map(([k,v])=>[k,String(v)])),{replace: 'q' in patch});
  }
  function sort(key: Query['sort']) {update({sort:key,order:query.sort===key&&query.order==='asc'?'desc':'asc'});}
  return <section className="panel invoice-panel" aria-labelledby="register-title">
    <div className="panel-heading"><div><h2 id="register-title">Invoice register</h2><p>All dates · All fictional records · AUD</p></div><Button variant="secondary" onClick={()=>{setParams({}); document.getElementById('invoice-search')?.focus();}}>Clear filters</Button></div>
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px_145px] my-6"><FormField id="invoice-search" label="Search invoice or client" type="search" value={query.q} maxLength={200} onChange={e=>update({q:e.target.value})} placeholder="Try Client Aster or INV-1111"/><div><label htmlFor="status-filter">Status</label><Select id="status-filter" value={query.status} onChange={e=>update({status:e.target.value})}><option>All</option>{statuses.map(s=><option key={s}>{s}</option>)}</Select></div><div><label htmlFor="page-size">Rows per page</label><Select id="page-size" value={query.pageSize} onChange={e=>update({pageSize:Number(e.target.value)})}>{[5,10,25].map(s=><option key={s}>{s}</option>)}</Select></div></div>
    <p className="text-sm text-muted mb-3" role="status" aria-live="polite">{result.count} {result.count===1?'invoice':'invoices'} found. Table filters do not change dashboard metrics.</p>
    <p className="text-xs text-muted mb-3 lg:hidden">Scroll sideways to see all invoice columns.</p><div className="table-scroll" tabIndex={0} role="region" aria-label="Invoice register, scroll horizontally on small screens"><table><caption className="sr-only">Invoice register in Australian dollars. Status uses 30 November 2026.</caption><thead><tr>{([['id','Invoice'],['client','Client'],['dueOn','Due date'],['amountCents','Amount AUD']] as const).map(([key,label])=><th scope="col" key={key} aria-sort={query.sort===key?(query.order==='asc'?'ascending':'descending'):undefined}><button onClick={()=>sort(key)}>{label} {query.sort===key?(query.order==='asc'?'↑':'↓'):'↕'}</button></th>)}<th scope="col">Outstanding AUD</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>{result.rows.map(r=>{const status=statusOf(r);return <tr key={r.id}><th scope="row"><Link to={`/invoices/${r.id}`}>{r.id}</Link></th><td>{clientName(r.clientId)}</td><td>{dateLabel(r.dueOn)}</td><td className="numeric">{money(r.amountCents)}</td><td className="numeric">{money(r.amountCents-r.receivedCents)}</td><td><Badge variant={status==='Paid'?'success':status==='Overdue'?'error':'default'}>{status}</Badge></td><td><Link to={`/invoices/${r.id}/edit`} aria-label={`Edit ${r.id}`}>Edit</Link></td></tr>;})}</tbody></table></div>
    {!result.count && <div className="empty-state"><h3>{rows.length?'No matching invoices':'No invoices yet'}</h3><p>{rows.length?'Try a different search or clear your filters.':'Create your first fictional invoice to get started.'}</p>{!rows.length&&<Link to="/invoices/new">Create invoice →</Link>}</div>}
    <nav aria-label="Invoice pagination" className="flex flex-wrap justify-between items-center gap-4 mt-5"><p className="text-sm text-muted">Page {result.page} of {result.pages}</p><div className="flex gap-3"><Button variant="secondary" disabled={result.page===1} onClick={()=>update({page:result.page-1})}>Previous</Button><Button variant="secondary" disabled={result.page===result.pages} onClick={()=>update({page:result.page+1})}>Next</Button></div></nav>
  </section>;
}
