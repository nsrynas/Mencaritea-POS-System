import { useCallback, useEffect, useRef, useState } from 'react';
import { api, imageUrl, rp } from '../api';
import Receipt from '../Receipt';
import { notify } from '../toast';
export default function Pos({ user, active = true }) {
  const [menus, setMenus] = useState([]), [tops, setTops] = useState([]), [cart, setCart] = useState([]);
  const [cust, setCust] = useState(''), [method, setMethod] = useState('cash'), [paid, setPaid] = useState('');
  const [err, setErr] = useState(''), [loadErr, setLoadErr] = useState(''), [done, setDone] = useState(null);
  const [search, setSearch] = useState(''), [category, setCategory] = useState('Semua');
  const [selectedToppings, setSelectedToppings] = useState({});
  const [menusLoading, setMenusLoading] = useState(true), [paying, setPaying] = useState(false);
  const [justAdded, setJustAdded] = useState(null);
  const hasLoadedRef = useRef(false), addedTimerRef = useRef(null);
  const load = useCallback(async () => {
    setLoadErr('');
    if (!hasLoadedRef.current) setMenusLoading(true);
    try {
      const [menuData, toppingData] = await Promise.all([api('/menus'), api('/toppings')]);
      setMenus(menuData);
      setTops(toppingData);
      hasLoadedRef.current = true;
    } catch (e) {
      setLoadErr(e.message);
    } finally {
      setMenusLoading(false);
    }
  }, []);
  useEffect(() => { if (active) void load(); }, [active, load]);
  useEffect(() => {
    if (!active) return undefined;
    const refresh = () => { void load(); };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [active, load]);
  useEffect(() => () => window.clearTimeout(addedTimerRef.current), []);
  const unit = l => l.price + l.t.reduce((s, i) => s + (tops.find(x => x.id === i)?.price || 0), 0);
  const total = cart.reduce((s, l) => s + unit(l) * l.qty, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartQtyByMenu = cart.reduce((counts, item) => {
    counts[item.id] = (counts[item.id] || 0) + item.qty;
    return counts;
  }, {});
  const categories = [...new Set(menus.map(menu => menu.category?.name).filter(Boolean))];
  useEffect(() => {
    if (category !== 'Semua' && menus.length && !menus.some(menu => menu.category?.name === category)) setCategory('Semua');
  }, [category, menus]);
  const visibleMenus = menus.filter(menu => {
    const matchesCategory = category === 'Semua' || menu.category?.name === category;
    const term = search.trim().toLocaleLowerCase('id-ID');
    return matchesCategory && (!term || `${menu.name} ${menu.category?.name || ''}`.toLocaleLowerCase('id-ID').includes(term));
  });
  const add = m => {
    const toppings = selectedToppings[m.id] || [];
    const lineKey = `${m.id}:${[...toppings].sort((a, b) => a - b).join(',')}`;
    setCart(current => {
      const menuQty = current.filter(item => item.id === m.id).reduce((sum, item) => sum + item.qty, 0);
      if (menuQty >= m.stock) return current;
      const line = current.find(item => item.key === lineKey);
      return line
        ? current.map(item => item.key === lineKey ? { ...item, qty: item.qty + 1 } : item)
        : [...current, { key: lineKey, id: m.id, name: m.name, price: m.price, stock: m.stock, qty: 1, t: toppings }];
    });
    setJustAdded(m.id);
    window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(current => current === m.id ? null : current), 850);
    notify(`${m.name} ditambahkan ke pesanan.`);
  };
  const upd = (key, f) => setCart(current => current.map(item => {
    if (item.key !== key) return item;
    const next = f(item);
    const otherQty = current.filter(other => other.id === item.id && other.key !== key).reduce((sum, other) => sum + other.qty, 0);
    return { ...next, qty: Math.min(next.qty, Math.max(item.stock - otherQty, 0)) };
  }).filter(item => item.qty > 0));
  const tog = (key, toppingId) => upd(key, item => ({
    ...item,
    t: item.t.includes(toppingId) ? item.t.filter(id => id !== toppingId) : [...item.t, toppingId],
  }));
  const toggleMenuTopping = (menuId, toppingId) => setSelectedToppings(current => {
    const selected = current[menuId] || [];
    const updated = selected.includes(toppingId)
      ? selected.filter(id => id !== toppingId)
      : [...selected, toppingId];
    return { ...current, [menuId]: updated };
  });
  async function pay() {
    if (paying) return;
    setErr('');
    setPaying(true);
    try {
      const o = await api('/orders', { method: 'POST', body: { customer: cust, method, paid: method === 'cash' ? Number(paid) || 0 : total,
        items: cart.map(l => ({ menu_id: l.id, qty: l.qty, toppings: l.t })) } });
      setDone(o); setCart([]); setSelectedToppings({}); setCust(''); setPaid(''); load();
      notify(`Pembayaran berhasil — ${o.invoice_no}`);
    } catch (e) { setErr(e.message); }
    finally { setPaying(false); }
  }
  return (
    <div className="page pos-layout">
      <section className="pos-catalog">
        <div className="pos-intro">
          <div>
            <span className="eyebrow-pill">PESANAN HARI INI</span>
            <h1>Mulai pesanan baru</h1>
            <p>{user?.name ? `Hai ${user.name}, ` : ''}pilih menu favorit pelanggan.</p>
          </div>
          <div className="pos-intro-decoration" aria-hidden="true"><span>🍃</span></div>
        </div>
        <div className="pos-summary-grid">
          <div className="pos-summary-card"><span className="summary-icon summary-icon-green">▦</span><div><small>Menu terdaftar</small><strong>{menus.length}</strong></div></div>
          <div className="pos-summary-card"><span className="summary-icon summary-icon-yellow">◉</span><div><small>Kategori</small><strong>{categories.length}</strong></div></div>
          <div className="pos-summary-card"><span className="summary-icon summary-icon-blue">＋</span><div><small>Item pesanan</small><strong>{itemCount}</strong></div></div>
        </div>
        <div className="menu-catalog-header">
          <div><h2>Pilih menu</h2><p>Temukan minuman untuk pesanan ini</p></div>
          <label className="menu-search">
            <span aria-hidden="true">⌕</span>
            <input aria-label="Cari menu" placeholder="Cari menu..." value={search} onChange={event => setSearch(event.target.value)} />
          </label>
        </div>
        <div className="category-filters" aria-label="Filter kategori menu">
          {['Semua', ...categories].map(name => (
            <button type="button" key={name} onClick={() => setCategory(name)} className={`category-filter ${category === name ? 'active' : ''}`} aria-pressed={category === name}>{name}</button>
          ))}
        </div>
        <div className="menu-grid">
          {loadErr && <div className="error-message menu-load-error">{loadErr}</div>}
          {menusLoading && menus.length === 0 && <div className="menu-loading-state"><span className="loading-spinner" />Memuat menu...</div>}
          {!menusLoading && visibleMenus.map(m => (
            <article key={m.id} className={`menu-card ${m.stock < 1 ? 'menu-card-unavailable' : ''}`}>
              <div className="menu-card-main">
                {m.image
                  ? <img className="menu-card-image" src={imageUrl(m.image)} alt={m.name} loading="lazy" />
                  : <div className="menu-card-image menu-card-image-placeholder" aria-hidden="true">🍃</div>}
                <div className="menu-card-info">
                  <strong className="menu-card-name">{m.name}</strong>
                  <span className="menu-card-size">{m.size}</span>
                  <span className="menu-card-price">{rp(m.price)}</span>
                  {m.stock < 1 && <span className="menu-card-stock">Habis</span>}
                </div>
              </div>
              {tops.length > 0 && (
                <div className="menu-card-toppings">
                  <strong>Topping</strong>
                  <div className="menu-topping-options">
                    {tops.map(t => {
                      const selected = (selectedToppings[m.id] || []).includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`menu-topping-chip ${selected ? 'active' : ''}`}
                          aria-pressed={selected}
                          title={`${t.name} · +${rp(t.price)}`}
                          onClick={() => toggleMenuTopping(m.id, t.id)}
                        >{t.name}</button>
                      );
                    })}
                  </div>
                </div>
              )}
              <button
                type="button"
                className={`menu-add-button ${justAdded === m.id ? 'added' : ''}`}
                disabled={m.stock < 1 || (cartQtyByMenu[m.id] || 0) >= m.stock}
                onClick={() => add(m)}
              >
                {m.stock < 1 ? 'Habis' : justAdded === m.id ? 'Ditambahkan ✓' : (cartQtyByMenu[m.id] || 0) >= m.stock ? 'Stok maksimal' : 'Add to Order'}
              </button>
            </article>
          ))}
          {!menusLoading && !loadErr && visibleMenus.length === 0 && <div className="menu-empty-state"><span>⌕</span><strong>Menu tidak ditemukan</strong><small>Coba kata kunci atau kategori yang berbeda.</small></div>}
        </div>
      </section>
      <div className="card cart-card">
        <div className="card-header"><div><span className="cart-kicker">RINGKASAN</span><h2>Pesanan</h2></div><span className="cart-count">{itemCount} item</span></div>
        <div className="cart-body">
          <input className="form-control" placeholder="Nama customer (opsional)" value={cust} onChange={e => setCust(e.target.value)} />
          <div className="cart-items">
            {cart.length === 0 && <div className="cart-empty"><span aria-hidden="true">＋</span><strong>Keranjang masih kosong</strong><small>Pilih menu untuk mulai membuat pesanan.</small></div>}
            {cart.map(l => (
              <div key={l.key} className="cart-item">
                <div className="cart-item-head"><span>{l.name}</span><span>{rp(unit(l) * l.qty)}</span></div>
                <div className="cart-controls">
                  <button type="button" onClick={() => upd(l.key, x => ({ ...x, qty: x.qty - 1 }))} className="quantity-button">−</button>
                  <b>{l.qty}</b>
                  <button type="button" onClick={() => upd(l.key, x => ({ ...x, qty: x.qty + 1 }))} className="quantity-button">+</button>
                </div>
                <div className="toppings">{tops.map(t => <label key={t.id} className="topping-label"><input type="checkbox" checked={l.t.includes(t.id)} onChange={() => tog(l.key, t.id)} /> {t.name} +{rp(t.price)}</label>)}</div>
              </div>))}
          </div>
          <div className="cart-total"><span>Total</span><strong>{rp(total)}</strong></div>
          <div className="payment-grid">
            <select className="form-control" value={method} onChange={e => setMethod(e.target.value)}>
              <option value="cash">Tunai</option><option value="qris">QRIS</option><option value="transfer">Transfer</option><option value="ewallet">E-Wallet</option>
            </select>
            {method === 'cash'
              ? <input type="number" className="form-control" placeholder="Uang diterima" value={paid} onChange={e => setPaid(e.target.value)} />
              : <input className="form-control" value={rp(total)} disabled readOnly />}
          </div>
          {method === 'cash' && <div className="change-row"><span>Kembalian</span><b>{rp(Math.max(Number(paid) - total, 0))}</b></div>}
          {err && <div className="error-message" style={{marginTop:'10px'}}>{err}</div>}
          <button onClick={pay} disabled={!cart.length || paying} className="primary-button" style={{width:'100%', marginTop:'12px'}}>
            {paying ? <><span className="button-spinner" />Memproses...</> : 'Bayar Pesanan'}
          </button>
        </div>
      </div>
      {done && <Receipt o={done} onClose={() => setDone(null)} />}
    </div>
  );
}
