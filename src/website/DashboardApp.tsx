import { useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router';
import { Alert, Button, Container, Dialog, Switch } from '../components';
import { WorkspaceProvider } from './WorkspaceProvider';
import { useWorkspace } from './context';
import { Overview } from './Overview';
import { InvoiceRegister } from './InvoiceRegister';
import { InvoiceDetail, InvoiceForm } from './InvoicePages';
import { clientName, money, summary } from './model';
import { clients, seed } from './seed';
import type { StoragePort } from './storage';
import './meridian.css';
function Clients() {
  const {clientId}=useParams();const {rows}=useWorkspace();
  const selected=clientId?clients.filter(c=>c.id===clientId):clients;
  if(!selected.length)return <section className="panel"><h2>Client not found</h2><Link to="/clients">Back to clients</Link></section>;
  return <section className="panel"><h2>{clientId?clientName(clientId):'Fictional clients'}</h2><p className="text-muted mt-2">Read-only client records · All issue dates · AUD</p><div className="grid gap-4 sm:grid-cols-2 mt-6">{selected.map(c=>{const total=summary(rows.filter(r=>r.clientId===c.id));return <article className="client-card" key={c.id}><h3><Link to={`/clients/${c.id}`}>{c.name}</Link></h3><p>Outstanding: {money(total.outstanding)}</p><Link to={`/invoices?q=${encodeURIComponent(c.name)}`}>View invoices →</Link></article>;})}</div></section>;
}
function Settings() {
  const {act,theme,changeTheme}=useWorkspace();
  return <section className="panel max-w-3xl"><h2>Demo settings</h2><p className="text-muted my-4">This workspace contains fictional records only. Changes are saved in this browser when storage is available.</p><Switch label="Dark mode" checked={theme==='dark'} onChange={e=>changeTheme(e.target.checked)}/><div className="mt-8"><h3 className="font-semibold mb-3">Start fresh</h3><p className="mb-4 text-muted">Replace all invoice changes with the original 14 sample records. Your theme will stay the same.</p><Dialog triggerLabel="Reset demo data" title="Reset all demo invoices?" description="This removes your changes and restores the original fictional dataset. This action cannot be undone.">{close=><div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={close}>Keep my changes</Button><Button onClick={()=>{act({type:'reset',rows:seed},'Demo data reset. Original sample records restored.');close();}}>Confirm reset</Button></div>}</Dialog></div></section>;
}
function Shell() {
  const {pathname}=useLocation();const previousPath=useRef(pathname);const {warning,message,undo,restore,theme,changeTheme}=useWorkspace();
  const title=pathname==='/'?'Business overview':pathname==='/invoices/new'?'Create an invoice':pathname.endsWith('/edit')?'Edit invoice':pathname==='/invoices'?'Invoices':pathname.startsWith('/invoices/')?'Invoice details':pathname.startsWith('/clients')?'Clients':pathname==='/demo-settings'?'Demo settings':'Page not found';
  useEffect(()=>{document.title=`${title} · Meridian`;if(previousPath.current!==pathname){document.getElementById('page-title')?.focus();window.scrollTo(0,0);previousPath.current=pathname;}},[pathname,title]);
  return <div className="meridian-app" data-theme={theme}><a className="skip-link" href="#main">Skip to content</a><div className="dashboard-shell"><aside className="sidebar"><Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">N</span>Meridian<small>Northline Studio · Fictional</small></Link><nav aria-label="Workspace"><NavLink to="/" end>Overview</NavLink><NavLink to="/invoices">Invoices</NavLink><NavLink to="/clients">Clients</NavLink><NavLink to="/demo-settings">Demo settings</NavLink></nav><div className="sidebar-bottom"><Switch label="Dark mode" checked={theme==='dark'} onChange={e=>changeTheme(e.target.checked)}/><p>Sample workspace<br/>All companies and records are fictional.</p></div></aside>
    <main id="main" className="workspace" tabIndex={-1}><Container size="full"><div className="topline"><p>Northline Studio <span aria-hidden="true">/</span> {title}</p><span className="demo-person"><span aria-hidden="true">AE</span>Alex Example · Demo analyst</span></div><header className="page-header"><div><p className="eyebrow">Client operations</p><h1 id="page-title" tabIndex={-1}>{title}</h1><p className="text-muted mt-2">A clear view of billing, receipts and the next action.</p></div><Link className="action-link" to="/invoices/new">New invoice</Link></header><p className="snapshot">Fictional snapshot: 30 Nov 2026 · Overview issue period: Jun–Nov 2026 · AUD · Not live data</p>
    <div className="space-y-6">{warning&&<Alert variant="error">{warning}</Alert>}<div className="feedback" role="status" aria-live="polite">{message}{undo&&<Button variant="secondary" onClick={restore}>Undo draft deletion</Button>}</div><Routes><Route path="/" element={<><Overview/><InvoiceRegister/></>}/><Route path="/invoices" element={<InvoiceRegister/>}/><Route path="/invoices/new" element={<InvoiceForm key="new"/>}/><Route path="/invoices/:invoiceId" element={<InvoiceDetail/>}/><Route path="/invoices/:invoiceId/edit" element={<EditRoute/>}/><Route path="/clients" element={<Clients/>}/><Route path="/clients/:clientId" element={<Clients/>}/><Route path="/demo-settings" element={<Settings/>}/><Route path="*" element={<section className="panel empty-state"><h2>Page not found</h2><Link to="/">Go to overview</Link></section>}/></Routes></div><footer className="footer"><span>All records, clients and people are fictional.</span><span>Browser-only demo · No requests or payments</span></footer></Container></main></div></div>;
}
function EditRoute(){const {invoiceId}=useParams();return <InvoiceForm key={invoiceId}/>;}
export function DashboardApp({storage}:{storage?:StoragePort}) {return <WorkspaceProvider storage={storage}><Shell/></WorkspaceProvider>;}
