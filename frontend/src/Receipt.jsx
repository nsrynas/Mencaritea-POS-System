import { rp } from './api';
export default function Receipt({ o, onClose }) {
  return (
    <div className="receipt-overlay">
      <div className="receipt-modal">
        <div id="receipt" className="receipt-paper">
          <div className="receipt-brand">MENCARITEA</div>
          <div className="receipt-meta">{o.invoice_no}<br />{new Date(o.ordered_at).toLocaleString('id-ID')}<br />Kasir: {o.user?.name}{o.customer && ' · ' + o.customer.name}</div>
          <hr />
          {o.items.map(i => <div key={i.id} className="receipt-item"><div className="receipt-line"><span>{i.qty}x {i.menu_name}</span><span>{rp(i.subtotal)}</span></div>
            {i.toppings.map(t => <div key={t.id} className="receipt-topping">+ {t.topping_name}</div>)}</div>)}
          <hr />
          <div className="receipt-line receipt-total"><span>Total</span><span>{rp(o.total)}</span></div>
          <div className="receipt-line"><span>{o.payment?.method.toUpperCase()}</span><span>{rp(o.payment?.amount_paid)}</span></div>
          <div className="receipt-line"><span>Kembali</span><span>{rp(o.payment?.change_amount)}</span></div>
          {o.status === 'void' && <div className="receipt-void">VOID: {o.void_reason}</div>}
        </div>
        <div className="receipt-actions"><button onClick={() => window.print()} className="primary-button">Cetak</button><button onClick={onClose} className="secondary-button">Tutup</button></div>
      </div>
    </div>
  );
}
