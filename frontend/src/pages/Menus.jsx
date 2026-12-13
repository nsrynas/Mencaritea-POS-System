import { useEffect, useState } from 'react';
import { api, imageUrl, rp } from '../api';
import { notify } from '../toast';

const empty = { name: '', category_id: '', size: 'M', price: '', stock: '' };

function MenuForm({ init, cats, onSave, label, onDel }) {
  const [f, setF] = useState(init);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(imageUrl(init.image));
  useEffect(() => {
    if (!imageFile) {
      setPreview(imageUrl(init.image));
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile, init.image]);
  const s = k => e => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={e => {
      e.preventDefault();
      const payload = new FormData();
      payload.append('name', f.name);
      payload.append('category_id', f.category_id || '');
      payload.append('size', f.size);
      payload.append('price', String(+f.price));
      payload.append('stock', String(+f.stock));
      if (imageFile) payload.append('image', imageFile);
      onSave(payload, Boolean(onDel))
        .then(() => {
          if (init === empty) {
            setF(empty);
            setImageFile(null);
          }
        });
    }} className="menu-row">
      <div className="menu-image-field">
        {preview
          ? <img className="menu-form-preview" src={preview} alt={`Foto ${f.name || 'menu'}`} />
          : <div className="menu-form-placeholder">Foto</div>}
        <input className="form-control menu-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImageFile(e.target.files?.[0] || null)} />
        <small>JPG, PNG, WebP · maks. 5 MB</small>
      </div>
        <div className="menu-form-fields">
          <input className="form-control" placeholder="Nama menu" value={f.name} onChange={s('name')} required />
          <select className="form-control" value={f.category_id ?? ''} onChange={s('category_id')}>
            <option value="">Tanpa kategori</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input className="form-control" value={f.size} onChange={s('size')} required aria-label="Ukuran" />
          <input className="form-control" type="number" placeholder="Harga" value={f.price} onChange={s('price')} required />
          <input className="form-control" type="number" placeholder="Stok" value={f.stock} onChange={s('stock')} required />
          <div className="menu-form-actions">
            <button className="primary-button">{label}</button>
            {onDel && <button type="button" onClick={onDel} className="danger-button">Nonaktifkan</button>}
          </div>
        </div>
    </form>
  );
}

function Mini({ title, items, onAdd, onDel, price }) {
  const [n, setN] = useState('');
  const [p, setP] = useState('');
  return (
    <div className="card" style={{padding:'18px'}}>
      <h2 style={{margin:'0 0 12px', fontSize:'16px'}}>{title}</h2>
      <form onSubmit={e => {
        e.preventDefault();
        onAdd(price ? { name: n, price: +p } : { name: n });
        setN('');
        setP('');
      }} className="inline-form">
        <input className="form-control" placeholder={`Nama ${title.toLowerCase()}`} value={n} onChange={e => setN(e.target.value)} required />
        {price && <input className="form-control" type="number" placeholder="Harga" value={p} onChange={e => setP(e.target.value)} required />}
        <button className="primary-button">Tambah</button>
      </form>
      <div className="chip-list">
        {items.map(i => (
          <span key={i.id} className="chip">
            {i.name}{price && ' — ' + rp(i.price)}
            <button type="button" onClick={() => onDel(i.id)} className="danger-button" aria-label={`Hapus ${i.name}`}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Menus() {
  const [menus, setMenus] = useState([]);
  const [cats, setCats] = useState([]);
  const [tops, setTops] = useState([]);
  const [err, setErr] = useState('');
  const load = () => { api('/menus').then(setMenus); api('/categories').then(setCats); api('/toppings').then(setTops); };
  useEffect(() => { load(); }, []);
  const run = (p, m, b) => api(p, { method: m, body: b }).then(data => {
    setErr('');
    load();
    return data;
  }).catch(e => { setErr(e.message); throw e; });

  return (
    <div className="page">
      <div className="page-heading"><div><h1>Kelola Menu</h1><p>Atur produk, kategori, topping, harga, dan stok.</p></div></div>
      {err && <div className="error-message" style={{marginBottom:'12px'}}>{err}</div>}
      <div className="card" style={{padding:'18px', marginBottom:'16px'}}>
        <h2 style={{margin:'0 0 12px', fontSize:'16px'}}>Tambah menu baru</h2>
        <MenuForm init={empty} cats={cats} label="Tambah Menu" onSave={b => run('/menus', 'POST', b).then(() => notify('Menu baru berhasil ditambahkan.'))} />
      </div>
      <div className="card" style={{padding:'18px', marginBottom:'16px'}}>
        <h2 style={{margin:'0 0 12px', fontSize:'16px'}}>Daftar menu</h2>
        {menus.map(m => (
          <MenuForm
            key={m.id + '-' + m.stock + '-' + m.price}
            init={m}
            cats={cats}
            label="Simpan"
            onSave={(b, isEditing) => {
              if (isEditing) b.append('_method', 'PUT');
              return run('/menus/' + m.id, 'POST', b).then(() => notify(`Menu ${m.name} berhasil diperbarui.`));
            }}
            onDel={() => run('/menus/' + m.id, 'DELETE').then(() => notify(`Menu ${m.name} berhasil dinonaktifkan.`))}
          />
        ))}
      </div>
      <div className="management-grid">
        <Mini title="Kategori" items={cats}
          onAdd={b => run('/categories', 'POST', b).then(() => notify('Kategori berhasil ditambahkan.'))}
          onDel={id => run('/categories/' + id, 'DELETE').then(() => notify('Kategori berhasil dihapus.'))} />
        <Mini title="Topping" price items={tops}
          onAdd={b => run('/toppings', 'POST', b).then(() => notify('Topping berhasil ditambahkan.'))}
          onDel={id => run('/toppings/' + id, 'DELETE').then(() => notify('Topping berhasil dihapus.'))} />
      </div>
    </div>
  );
}
