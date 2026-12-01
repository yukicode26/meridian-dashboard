// Pure model checks for the isolated concept only.
const assert = require('node:assert/strict');
const m = require('./data.cjs');
let checks = 0;
function check(label, run) { run(); checks++; console.log('PASS ' + label); }
check('aggregate cents and draft exclusion', () => assert.deepEqual(m.summary(m.rows), {billed:8560000,received:6030000,outstanding:2530000,overdue:1340000,overdueCount:3}));
check('chart and headline reconciliation', () => { const months=m.months(m.rows); assert.equal(months.reduce((s,r)=>s+r.billed,0),8560000); assert.equal(months.reduce((s,r)=>s+r.received,0),6030000); });
check('case-insensitive trimmed search', () => assert.equal(m.select(m.rows,{q:'  ASTER  '}).all.length,3));
check('combined search and overdue filter', () => assert.equal(m.select(m.rows,{q:'morrow',statusFilter:'Overdue'}).all[0].id,'INV-806'));
check('numeric sorting', () => {const a=m.select(m.rows,{sort:'amountCents',direction:'asc',pageSize:25}).all; assert.equal(a[0].amountCents,250000); assert.equal(a.at(-1).amountCents,1120000);});
check('pagination and clamping', () => {assert.equal(m.select(m.rows,{page:99}).page,3); assert.equal(m.select(m.rows,{q:'missing',page:99}).page,1);});
check('draft and part-paid status', () => {assert.equal(m.invoiceStatus(m.rows[12]),'Draft'); assert.equal(m.invoiceStatus(m.rows[5]),'Overdue');});
check('valid cents and leap date', () => assert.deepEqual(m.validate({amount:'0.01',dueOn:'2028-02-29'}),{}));
check('invalid amount and date rejection', () => {for(const amount of ['0','-1','1.001','NaN','10000001']) assert.ok(m.validate({amount,dueOn:'2026-12-01'}).amount); assert.ok(m.validate({amount:'1',dueOn:'2026-02-30'}).dueOn);});
check('received amount lower bound', () => assert.ok(m.validate({amount:'5',dueOn:'2026-12-01'},600).amount));
check('immutable selection', () => {const before=JSON.stringify(m.rows);m.select(m.rows,{sort:'amountCents'});assert.equal(JSON.stringify(m.rows),before);});
console.log(checks+' model checks passed. These are not browser interaction tests.');
