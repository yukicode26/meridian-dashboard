import { Link } from 'react-router';
import { Card } from '../components';
import { useWorkspace } from './context';
import { clientName, inPeriod, money, monthly, statusOf, summary } from './model';
export function Overview() {
  const {rows} = useWorkspace();
  const period = rows.filter(inPeriod);
  const totals = summary(period);
  const months = monthly(period);
  const maximum = Math.max(1,...months.map(m=>m.billed));
  const scale = Math.ceil(maximum / 500000) * 500000;
  const ratio = totals.billed ? totals.received / totals.billed * 100 : 0;
  const overdue = period.filter(r=>statusOf(r)==='Overdue').sort((a,b)=>a.dueOn.localeCompare(b.dueOn));
  const metrics = [ ['Issued invoice value',totals.billed,'Drafts excluded · AUD'], ['Received against issued',totals.received,'Issue-cohort basis · AUD'], ['Still outstanding',totals.outstanding,'Issued less received · AUD'], ['Past due',totals.overdue,`${totals.overdueCount} invoices · as of 30 Nov`] ] as const;
  return <>
    <dl className="grid grid-cols-1 gap-4 min-[375px]:grid-cols-2 xl:grid-cols-4" aria-label="Dashboard metrics">
      {metrics.map(([label,value,note])=><Card key={label} className="metric"><dt>{label}</dt><dd><span className="metric-value">{money(value)}</span><span className="metric-note">{note}</span></dd></Card>)}
    </dl>
    <div className="overview-grid">
      <section className="panel" aria-labelledby="cohorts-title"><div className="panel-heading"><h2 id="cohorts-title">Invoice cohorts</h2><p>AUD · June–November 2026</p></div>
        <p className="text-xs text-muted mt-4 sm:hidden">Scroll sideways to see all six months.</p><div className="chart-scroll" tabIndex={0} role="region" aria-label="Invoice cohort chart, scroll horizontally on small screens"><svg className="cohort-chart" viewBox="0 0 600 280" role="img" aria-labelledby="chart-title" aria-describedby="chart-description">
          <title id="chart-title">Issued invoice value and received amounts by issue month</title>
          <desc id="chart-description">Bars start at zero. Receipts are grouped by invoice issue month, not payment date. Exact values follow in the chart data table.</desc>
          {[0,1,2,3,4].map(n=><g key={n}><line x1="65" x2="585" y1={225-n*48} y2={225-n*48} className="chart-grid"/><text x="54" y={229-n*48} textAnchor="end">{new Intl.NumberFormat('en-AU',{notation:'compact'}).format(scale*n/4/100)}</text></g>)}
          {months.map((m,i)=><g key={m.month}><rect x={83+i*84} y={225-m.billed/scale*192} width="23" height={m.billed/scale*192} className="bar-issued"/><rect x={110+i*84} y={225-m.received/scale*192} width="23" height={m.received/scale*192} className="bar-received"/><text x={108+i*84} y="251" textAnchor="middle">{m.month}</text></g>)}
        </svg></div>
        <div className="chart-legend"><span><i className="bar-issued"/>Issued</span><span><i className="bar-received"/>Received against issued</span></div>
        <p className="text-sm text-muted mt-4">Grouped by invoice issue month. This is not a cash-flow or recognised-revenue chart.</p>
        {totals.billed===0 && <p className="mt-4">No issued invoices in this period yet.</p>}
        <details className="mt-5"><summary>View exact chart data</summary><div className="table-scroll mt-3" tabIndex={0} role="region" aria-label="Exact chart data"><table><caption>Invoice cohorts · AUD · June–November 2026</caption><thead><tr><th scope="col">Month issued</th><th scope="col">Issued AUD</th><th scope="col">Received against cohort AUD</th></tr></thead><tbody>{months.map(m=><tr key={m.month}><th scope="row">{m.month}</th><td>{money(m.billed)}</td><td>{money(m.received)}</td></tr>)}</tbody></table></div></details>
      </section>
      <section className="panel" aria-labelledby="collection-title"><div className="panel-heading"><h2 id="collection-title">Collection progress</h2><p>Issue-cohort view</p></div><p className="collection-number">{ratio.toFixed(1)}%</p><p className="text-sm text-muted">Of the value invoiced in this sample period has been received.</p><div className="collection-track" role="progressbar" aria-label="Received as a percentage of issued value" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(ratio.toFixed(1))}><span style={{width:`${ratio}%`}}/></div>
        <div className="attention"><strong>{money(totals.overdue)} needs follow-up</strong><p>{totals.overdueCount} overdue invoices, including part-paid balances.</p><Link to="/invoices?status=Overdue">Review overdue invoices →</Link></div>
        <h3 className="font-semibold mt-6">Follow-up queue</h3><div className="divide-y divide-border">{overdue.length ? overdue.map(r=><div className="queue-row" key={r.id}><div><strong>{clientName(r.clientId)}</strong><p>{r.id}</p></div><div><strong>{money(r.amountCents-r.receivedCents)}</strong><Link to={`/invoices/${r.id}`}>View invoice</Link></div></div>) : <p className="mt-3 text-muted">No overdue invoices in this period.</p>}</div>
      </section>
    </div>
  </>;
}
