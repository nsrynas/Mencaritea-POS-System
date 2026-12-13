import { useEffect, useState } from 'react';
import { api } from '../api';
import { notify } from '../toast';
export default function Users({ me }) {
  const [us, setUs] = useState([]), [f, setF] = useState({ name: '', email: '', role: 'staff', password: '' }), [err, setErr] = useState('');
  const load = () => api('/users').then(setUs);
  useEffect(() => { load(); }, []);
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const run = (p, m, b) => api(p, { method: m, body: b }).then(() => { setErr(''); load(); }).catch(e => { setErr(e.message); throw e; });
  return (
    <div className="page">{err && <div className="error-message" style={{marginBottom:'12px'}}>{err}</div>}
      <div className="page-heading"><div><h1>Pengguna</h1><p>Kelola akses staf dan pemilik.</p></div></div>
      <div className="card" style={{padding:'18px', marginBottom:'16px'}}>
        <h2 style={{margin:'0 0 12px', fontSize:'16px'}}>Tambah pengguna</h2>
        <form onSubmit={e => {
          e.preventDefault();
          run('/users', 'POST', f).then(() => { setF({ name:'', email:'', role:'staff', password:'' }); notify(`Pengguna ${f.name} berhasil ditambahkan.`); });
        }} className="user-form">
          <input className="form-control" placeholder="Nama" value={f.name} onChange={s('name')} required />
          <input className="form-control" type="email" placeholder="Email" value={f.email} onChange={s('email')} required />
          <select className="form-control" value={f.role} onChange={s('role')}><option value="staff">Staff</option><option value="owner">Pemilik</option></select>
          <input className="form-control" type="password" placeholder="Password (min 8)" value={f.password} onChange={s('password')} required />
          <button className="primary-button">Tambah</button>
        </form>
      </div>
      <div className="card" style={{padding:'18px'}}>
        <h2 style={{margin:'0 0 12px', fontSize:'16px'}}>Daftar pengguna</h2>
        <div className="user-list">
          {us.map(u => (
            <div key={u.id} className="user-row">
              <div className="user-main">
                <div className="user-avatar">{u.name?.charAt(0).toUpperCase()}</div>
                <div><b>{u.name}</b><div className="user-role">{u.email} · {u.role === 'owner' ? 'Pemilik' : 'Staff'}</div></div>
              </div>
              {u.id !== me.id && <button className="danger-button" onClick={() => run('/users/' + u.id, 'DELETE').then(() => notify(`Pengguna ${u.name} berhasil dihapus.`))}>Hapus</button>}
            </div>
          ))}
        </div>
      </div>
    </div>);
}
