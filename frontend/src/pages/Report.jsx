import { useEffect, useState } from 'react';
import { api, rp } from '../api';
import Receipt from '../Receipt';
import { notify } from '../toast';
const iso = d => d.toISOString().slice(0, 10);
export default function Report() {
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 2))), [to, setTo] = useState(iso(now));
  const [d, setD] = useState(null), [rc, setRc] = useState(null), [err, setErr] = useState('');
  const load = () => api(`/report?from=${from}&to=${to}`).then(setD).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  async function voidIt(o) {
    const reason = window.prompt('Alasan void?'); if (!reason) return;
    try { await api(`/orders/${o.id}/void`, { method: 'POST', body: { reason } }); load(); notify(`Transaksi ${o.invoice_no} berhasil di-void.`); } catch (e) { setErr(e.message); }
  }
  if (!d) return <div>{err || 'Memuat...'}</div>;
  const Card = ({ t, v }) => <div className="bg-white p-3 rounded shadow"><div className="text-sm">{t}</div><b className="text-xl">{v}</b></div>;
  return (
    <div className="page">{err && <div className="error-message" style={{marginBottom:'12px'}}>{err}</div>}
      <div className="page-heading">
        <div><h1>Laporan Penjualan</h1><p>Ringkasan pendapatan dan transaksi.</p></div>
        <div className="inline-form" style={{margin:0}}>
          <input type="date" className="form-control" value={from} onChange={e => setFrom(e.target.value)} />
          <input type="date" className="form-control" value={to} onChange={e => setTo(e.target.value)} />
          <button onClick={load} className="primary-button">Filter</button>
        </div>
      </div>
      <div className="metrics-grid">
        <div className="card metric-card"><div className="metric-label">Pendapatan</div><div className="metric-value">{rp(d.summary.revenue)}</div></div>
        <div className="card metric-card"><div className="metric-label">Transaksi lunas</div><div className="metric-value">{d.summary.count}</div></div>
        <div className="card metric-card"><div className="metric-label">Void</div><div className="metric-value">{d.summary.void}</div></div>
      </div>
      <div className="report-grid">
        <div className="card"><div className="card-header"><h2>Penjualan harian</h2></div><div className="report-list">{d.daily.map(x => <div key={x.date} className="report-list-row"><span>{x.date}</span><b>{rp(x.total)}</b></div>)}</div></div>
        <div className="card"><div className="card-header"><h2>Produk terlaris</h2></div><div className="report-list">{d.top.map(x => <div key={x.menu_name} className="report-list-row"><span>{x.menu_name}</span><b>{x.qty} cup</b></div>)}</div></div>
      </div>
      <div className="card table-wrap">
      <table className="data-table"><thead><tr><th>Invoice</th><th>Waktu</th><th>Kasir</th><th>Bayar</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
        {d.orders.map(o => <tr key={o.id}><td><button className="invoice-link" onClick={() => api('/orders/' + o.id).then(setRc)}>{o.invoice_no}</button></td>
          <td>{new Date(o.ordered_at).toLocaleString('id-ID')}</td><td>{o.user?.name}</td><td>{o.payment?.method}</td><td>{rp(o.total)}</td><td>{o.status}</td>
          <td>{o.status === 'paid' && <button className="danger-button" onClick={() => voidIt(o)}>Void</button>}</td></tr>)}</tbody></table>
      </div>
      {rc && <Receipt o={rc} onClose={() => setRc(null)} />}
    </div>);
}
