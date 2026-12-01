const asOf = '2026-11-30';
const clients = ['Client Aster', 'Client Cove', 'Client Kestrel', 'Client Lumen', 'Client Morrow'];
const rows = [
 ['INV-601',0,'2026-06-03','2026-06-18',480000,480000,'issued'],
 ['INV-602',1,'2026-06-17','2026-07-01',960000,960000,'issued'],
 ['INV-703',2,'2026-07-03','2026-07-17',320000,320000,'issued'],
 ['INV-704',3,'2026-07-20','2026-08-03',750000,750000,'issued'],
 ['INV-805',0,'2026-08-05','2026-08-19',640000,640000,'issued'],
 ['INV-806',4,'2026-08-22','2026-09-05',1120000,560000,'issued'],
 ['INV-907',1,'2026-09-04','2026-09-18',580000,580000,'issued'],
 ['INV-908',2,'2026-09-21','2026-10-05',840000,840000,'issued'],
 ['INV-1009',3,'2026-10-05','2026-10-19',420000,0,'issued'],
 ['INV-1010',4,'2026-10-25','2026-11-08',900000,900000,'issued'],
 ['INV-1111',0,'2026-11-09','2026-11-23',360000,0,'issued'],
 ['INV-1112',1,'2026-11-20','2026-12-04',680000,0,'issued'],
 ['INV-1113',2,'2026-11-25','2026-12-09',250000,0,'draft'],
 ['INV-1114',4,'2026-11-28','2026-12-12',510000,0,'issued'],
].map(([id, client, issuedOn, dueOn, amountCents, receivedCents, state]) => ({id,client:clients[client],issuedOn,dueOn,amountCents,receivedCents,state}));
function invoiceStatus(row){return row.state==='draft'?'Draft':row.receivedCents===row.amountCents?'Paid':row.dueOn<asOf?'Overdue':'Open';}
function summary(data){const issued=data.filter(r=>r.state!=='draft');const billed=issued.reduce((s,r)=>s+r.amountCents,0);const received=issued.reduce((s,r)=>s+r.receivedCents,0);return{billed,received,outstanding:billed-received,overdue:issued.filter(r=>invoiceStatus(r)==='Overdue').reduce((s,r)=>s+r.amountCents-r.receivedCents,0),overdueCount:issued.filter(r=>invoiceStatus(r)==='Overdue').length};}
function select(data,{q='',statusFilter='All',sort='dueOn',direction='asc',page=1,pageSize=5}={}){let filtered=data.filter(r=>(statusFilter==='All'||invoiceStatus(r)===statusFilter)&&(`${r.id} ${r.client}`.toLowerCase().includes(q.trim().toLowerCase())));filtered.sort((a,b)=>{const x=sort==='amountCents'?a.amountCents:sort==='client'?a.client:a.dueOn;const y=sort==='amountCents'?b.amountCents:sort==='client'?b.client:b.dueOn;const c=typeof x==='number'?x-y:String(x).localeCompare(String(y),'en-AU');return(c||a.id.localeCompare(b.id))*(direction==='asc'?1:-1)});const pages=Math.max(1,Math.ceil(filtered.length/pageSize));const currentPage=Math.max(1,Math.min(page,pages));return{all:filtered,rows:filtered.slice((currentPage-1)*pageSize,currentPage*pageSize),pages,page:currentPage};}
function validate({amount,dueOn},receivedCents=0){const errors={};if(!/^\d+(\.\d{1,2})?$/.test(String(amount))||Number(amount)<=0||Number(amount)>10000000)errors.amount='Enter a fictional amount from $0.01 to $10,000,000, with up to 2 decimals.';else if(Math.round(Number(amount)*100)<receivedCents)errors.amount='Amount cannot be below the amount already received.';if(!/^\d{4}-\d{2}-\d{2}$/.test(dueOn)||Number.isNaN(Date.parse(dueOn+'T00:00:00Z'))||new Date(dueOn+'T00:00:00Z').toISOString().slice(0,10)!==dueOn)errors.dueOn='Enter a valid date.';return errors;}
function months(data){return ['06','07','08','09','10','11'].map((m,i)=>{const cohort=data.filter(r=>r.issuedOn.slice(0,7)==='2026-'+m&&r.state!=='draft');return{month:['Jun','Jul','Aug','Sep','Oct','Nov'][i],...summary(cohort)}});}
if(typeof module!=='undefined')module.exports={asOf,clients,rows,invoiceStatus,summary,select,validate,months};
