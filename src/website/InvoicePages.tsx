import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Alert, Badge, Button, Dialog, FormField, Select } from '../components';
import { useWorkspace } from './context';
import { AS_OF, clients } from './seed';
import { clientName, dateLabel, money, parseAmount, statusOf, validateForm, type FormValues } from './model';

export function MissingInvoice() {return <section className="panel empty-state"><h2>Invoice not found</h2><p>This record may have been deleted or the link may be incorrect.</p><Link to="/invoices">Back to invoices</Link></section>;}
export function InvoiceForm() {
  const {invoiceId}=useParams();
  const {rows,act}=useWorkspace();
  const existing=rows.find(r=>r.id===invoiceId);
  const navigate=useNavigate();
  const [value,setValue]=useState<FormValues>(()=>({clientId:existing?.clientId??clients[0].id,amount:existing?String(existing.amountCents/100):'',issuedOn:existing?.issuedOn??AS_OF,dueOn:existing?.dueOn??'2026-12-14'}));
  const [errors,setErrors]=useState<ReturnType<typeof validateForm>>({});
  if(invoiceId&&!existing) return <MissingInvoice/>;
  function field(key:keyof FormValues,text:string) {setValue({...value,[key]:text});setErrors({...errors,[key]:undefined});}
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors=validateForm(value,existing);setErrors(errors);
    if(Object.keys(errors).length) {document.getElementById(`field-${Object.keys(errors)[0]}`)?.focus();return;}
    const id=existing?.id??`INV-${crypto.randomUUID()}`;
    act({type:'save',invoice:{id,clientId:value.clientId,issuedOn:value.issuedOn,dueOn:value.dueOn,amountCents:parseAmount(value.amount)!,receivedCents:existing?.receivedCents??0,state:existing?.state??'draft'}},existing?`Updated ${id}.`:`Created draft ${id}.`);
    navigate(`/invoices/${id}`);
  }
  return <section className="panel max-w-3xl"><h2>{existing?`Edit ${existing.id}`:'New invoice'}</h2><p className="text-muted mt-2">Fictional demo only. New invoices are saved as drafts.</p>
    <form noValidate onSubmit={submit} className="grid gap-5 mt-6">
      {Object.values(errors).some(Boolean)&&<Alert variant="error">Please check the marked fields. Your entries have been kept.</Alert>}
      <div><label htmlFor="field-clientId">Fictional client</label><Select id="field-clientId" value={value.clientId} onChange={e=>field('clientId',e.target.value)} error={!!errors.clientId} aria-describedby={errors.clientId?'client-error':undefined}>{clients.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</Select>{errors.clientId&&<p id="client-error" className="text-error">{errors.clientId}</p>}</div>
      <FormField id="field-amount" label="Amount AUD" inputMode="decimal" value={value.amount} onChange={e=>field('amount',e.target.value)} errorMessage={errors.amount} required/>
      {existing&&<p className="text-sm text-muted">Already received: {money(existing.receivedCents)}. Payments are fixed fictional demo records.</p>}
      <div className="grid gap-5 sm:grid-cols-2"><FormField id="field-issuedOn" label="Issue date" type="date" min="1900-01-01" max="2100-12-31" value={value.issuedOn} onChange={e=>field('issuedOn',e.target.value)} errorMessage={errors.issuedOn} required/><FormField id="field-dueOn" label="Due date" type="date" min="1900-01-01" max="2100-12-31" value={value.dueOn} onChange={e=>field('dueOn',e.target.value)} errorMessage={errors.dueOn} required/></div>
      <div className="flex flex-wrap gap-4 items-center"><Button type="submit">Save invoice</Button><Dialog triggerLabel="Cancel editing" title="Discard unsaved changes?" description="Your current form entries will be lost. The saved invoice will stay unchanged.">{close=><div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={close}>Keep editing</Button><Button onClick={()=>{close();navigate(existing?`/invoices/${existing.id}`:'/invoices');}}>Discard changes</Button></div>}</Dialog></div>
    </form>
  </section>;
}
export function InvoiceDetail() {
  const {invoiceId}=useParams();const {rows,act}=useWorkspace();const navigate=useNavigate();
  const row=rows.find(r=>r.id===invoiceId);
  if(!row) return <MissingInvoice/>;
  const status=statusOf(row);
  return <section className="panel max-w-3xl"><div className="panel-heading"><h2>{row.id}</h2><Badge variant={status==='Paid'?'success':status==='Overdue'?'error':'default'}>{status}</Badge></div>
    <dl className="detail-grid">{[['Client',clientName(row.clientId)],['Issue date',dateLabel(row.issuedOn)],['Due date',dateLabel(row.dueOn)],['Amount AUD',money(row.amountCents)],['Received AUD',money(row.receivedCents)],['Outstanding AUD',money(row.amountCents-row.receivedCents)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {row.receivedCents>0&&row.receivedCents<row.amountCents&&<p className="mb-6 text-muted">Partially paid. The remaining balance is included in outstanding totals.</p>}
    <div className="flex flex-wrap items-center gap-4"><Link className="action-link" to={`/invoices/${row.id}/edit`}>Edit invoice</Link><Link to="/invoices">Back to invoices</Link>
    {row.state==='draft'&&<><Dialog triggerLabel="Issue invoice" title="Issue this fictional invoice?" description="Issued invoices cannot return to draft or be deleted. Nothing is sent to the client.">{close=><div className="flex gap-3 flex-wrap"><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={()=>{act({type:'save',invoice:{...row,state:'issued'}},`Issued ${row.id}. Dashboard totals updated.`);close();}}>Confirm issue</Button></div>}</Dialog>
    <Dialog triggerLabel="Delete draft" title="Delete this draft?" description={`${row.id} will be removed. You can undo this deletion during this visit.`}>{close=><div className="flex gap-3 flex-wrap"><Button variant="secondary" onClick={close}>Keep draft</Button><Button onClick={()=>{close();act({type:'delete',id:row.id},`Deleted ${row.id}. Undo is available.`);navigate('/invoices');}}>Confirm delete</Button></div>}</Dialog></>}
    </div><p className="text-sm text-muted mt-6">Status uses the fixed demo date: 30 November 2026. No real billing or payments.</p>
  </section>;
}
