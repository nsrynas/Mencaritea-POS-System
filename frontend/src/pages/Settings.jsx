import { useCallback, useEffect, useState } from 'react';
import { api, imageUrl } from '../api';
import { notify } from '../toast';

const emptyStaff = { name: '', email: '', role: 'staff', password: '', password_confirmation: '' };
const roleName = role => role === 'owner' ? 'Pemilik' : 'Staff';

function Avatar({ name, avatarPath, preview, large = false, onChange }) {
  const image = preview || (avatarPath ? imageUrl(avatarPath) : '');
  return (
    <div className={`settings-avatar ${large ? 'large' : ''}`}>
      {image ? <img src={image} alt={`Foto profil ${name}`} /> : <span aria-hidden="true">{name?.trim().charAt(0).toUpperCase() || '?'}</span>}
      {onChange && (
        <label className="settings-avatar-edit" title="Ubah foto profil">
          <input type="file" accept="image/*" aria-label="Pilih foto profil" onChange={onChange} />
          <span aria-hidden="true">✎</span>
        </label>
      )}
    </div>
  );
}

function ProfileSection({ me, onProfileChange }) {
  const [form, setForm] = useState({ name: me.name || '', password: '', password_confirmation: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ name: me.name || '', password: '', password_confirmation: '' });
    setAvatarFile(null);
  }, [me.id, me.name]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview('');
      return;
    }
    const preview = URL.createObjectURL(avatarFile);
    setAvatarPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [avatarFile]);

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar untuk foto profil.');
      setAvatarFile(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2 MB.');
      setAvatarFile(null);
      return;
    }
    setError('');
    setAvatarFile(file);
  }

  async function save(event) {
    event.preventDefault();
    setError('');
    if (form.password && form.password !== form.password_confirmation) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    const body = { name: form.name.trim() };
    if (form.password) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
    }

    setSaving(true);
    try {
      let updated;
      if (avatarFile) {
        const upload = new FormData();
        Object.entries(body).forEach(([key, value]) => upload.append(key, value));
        upload.append('avatar', avatarFile);
        upload.append('_method', 'PUT');
        updated = await api('/profile', { method: 'POST', body: upload });
      } else {
        updated = await api('/profile', { method: 'PUT', body });
      }
      onProfileChange(updated);
      setAvatarFile(null);
      setForm({ name: updated.name, password: '', password_confirmation: '' });
      notify('Profil berhasil diperbarui.');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card settings-card">
      <div className="settings-card-heading">
        <h2>Informasi Personal</h2>
        <p>Perbarui informasi akun dan password Anda.</p>
      </div>
      <div className="settings-profile-summary">
        <Avatar name={me.name} avatarPath={me.avatar_path} preview={avatarPreview} large onChange={chooseAvatar} />
        <div><strong>{me.name}</strong><span>{roleName(me.role)}</span></div>
      </div>
      <form className="settings-form" onSubmit={save}>
        <label className="settings-field">
          <span>Nama</span>
          <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={25} required />
        </label>
        <label className="settings-field">
          <span>Email</span>
          <input className="form-control" value={me.email || ''} readOnly />
        </label>
        <label className="settings-field">
          <span>Role</span>
          <input className="form-control" value={roleName(me.role)} readOnly />
        </label>
        <div className="settings-password-grid">
          <label className="settings-field">
            <span>Password Baru</span>
            <input className="form-control" type="password" autoComplete="new-password" minLength={8} placeholder="Kosongkan jika tidak diubah" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </label>
          <label className="settings-field">
            <span>Konfirmasi Password</span>
            <input className="form-control" type="password" autoComplete="new-password" minLength={8} placeholder="Ulangi password baru" value={form.password_confirmation} onChange={e => setForm({ ...form, password_confirmation: e.target.value })} />
          </label>
        </div>
        {error && <div className="error-message settings-error">{error}</div>}
        <div className="settings-actions">
          <button type="button" className="secondary-button" onClick={() => setForm({ name: me.name || '', password: '', password_confirmation: '' })}>Batalkan</button>
          <button className="primary-button" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
        </div>
      </form>
    </section>
  );
}

function StaffSection({ me }) {
  const [staff, setStaff] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyStaff);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const selected = staff.find(user => user.id === selectedId);

  const load = useCallback(async () => {
    try {
      const users = await api('/users');
      const others = users.filter(user => user.id !== me.id);
      setStaff(others);
      setSelectedId(current => others.some(user => user.id === current) ? current : (others[0]?.id ?? null));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [me.id]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (creating) setForm(emptyStaff);
    else if (selected) setForm({ name: selected.name, email: selected.email, role: selected.role, password: '', password_confirmation: '' });
  }, [creating, selected, selectedId]);

  async function save(event) {
    event.preventDefault();
    setError('');
    if (form.password && form.password !== form.password_confirmation) {
      setError('Konfirmasi password tidak sama.');
      return;
    }
    if (creating && !form.password) {
      setError('Password wajib diisi untuk staff baru.');
      return;
    }

    const body = { name: form.name.trim(), email: form.email.trim(), role: form.role };
    if (form.password) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
    }
    setBusy(true);
    try {
      await api(creating ? '/users' : `/users/${selectedId}`, { method: creating ? 'POST' : 'PUT', body });
      notify(creating ? `Pengguna ${form.name} berhasil ditambahkan.` : `Profil ${form.name} berhasil diperbarui.`);
      setCreating(false);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeSelected() {
    if (!selected || !window.confirm(`Hapus pengguna ${selected.name}?`)) return;
    setBusy(true);
    setError('');
    try {
      await api(`/users/${selected.id}`, { method: 'DELETE' });
      notify(`Pengguna ${selected.name} berhasil dihapus.`);
      setSelectedId(null);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="settings-staff-layout">
      <section className="card staff-directory">
        <div className="staff-directory-heading">
          <h2>Staff</h2>
          <button type="button" className="primary-button" onClick={() => { setCreating(true); setSelectedId(null); }}>Tambah Staff</button>
        </div>
        <div className="staff-directory-list">
          {staff.map(user => (
            <button type="button" key={user.id} className={`staff-directory-item ${!creating && selectedId === user.id ? 'active' : ''}`} onClick={() => { setCreating(false); setSelectedId(user.id); }}>
              <Avatar name={user.name} avatarPath={user.avatar_path} />
              <span><strong>{user.name}</strong><small>{roleName(user.role)}</small></span>
            </button>
          ))}
          {staff.length === 0 && <p className="staff-empty">Belum ada staff lain.</p>}
        </div>
      </section>
      <section className="card settings-card staff-editor">
        <div className="settings-card-heading">
          <h2>{creating ? 'Tambah Staff' : 'Edit Staff'}</h2>
          <p>{creating ? 'Buat akun baru untuk tim Anda.' : 'Perbarui informasi dan akses pengguna.'}</p>
        </div>
        {creating || selected ? (
          <>
            <div className="settings-profile-summary">
              <Avatar name={creating ? form.name : selected?.name} avatarPath={creating ? undefined : selected?.avatar_path} large />
              <div><strong>{creating ? (form.name || 'Staff baru') : selected?.name}</strong><span>{roleName(creating ? form.role : selected?.role)}</span></div>
            </div>
            <form className="settings-form" onSubmit={save}>
              <label className="settings-field">
                <span>Nama</span>
                <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={25} required />
              </label>
              <label className="settings-field">
                <span>Email</span>
                <input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </label>
              <label className="settings-field">
                <span>Role</span>
                <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="staff">Staff</option><option value="owner">Pemilik</option>
                </select>
              </label>
              <div className="settings-password-grid">
                <label className="settings-field">
                  <span>{creating ? 'Password' : 'Password Baru'}</span>
                  <input className="form-control" type="password" autoComplete="new-password" minLength={8} required={creating} placeholder={creating ? 'Minimal 8 karakter' : 'Kosongkan jika tidak diubah'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                </label>
                <label className="settings-field">
                  <span>Konfirmasi Password</span>
                  <input className="form-control" type="password" autoComplete="new-password" minLength={8} required={creating} placeholder="Ulangi password" value={form.password_confirmation} onChange={e => setForm({ ...form, password_confirmation: e.target.value })} />
                </label>
              </div>
              {error && <div className="error-message settings-error">{error}</div>}
              <div className="settings-actions">
                {!creating && <button type="button" className="danger-button" onClick={removeSelected} disabled={busy}>Hapus</button>}
                <span />
                <button className="primary-button" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </>
        ) : <div className="staff-empty staff-editor-empty">Pilih staff atau tambah akun baru.</div>}
      </section>
    </div>
  );
}

export default function Settings({ me, owner, onProfileChange, onManageMenus }) {
  const [section, setSection] = useState('profile');
  return (
    <div className="page settings-page">
      <div className="page-heading"><div><h1>Pengaturan</h1><p>Kelola profil akun dan akses tim.</p></div></div>
      <div className="settings-layout">
        <nav className="card settings-nav" aria-label="Pengaturan akun">
          <span className="settings-nav-label">Pengaturan</span>
          <button type="button" className={`settings-nav-item ${section === 'profile' ? 'active' : ''}`} onClick={() => setSection('profile')}><span aria-hidden="true">♙</span>Profil Saya</button>
          {owner && <button type="button" className={`settings-nav-item ${section === 'staff' ? 'active' : ''}`} onClick={() => setSection('staff')}><span aria-hidden="true">♧</span>Staff</button>}
          {owner && <button type="button" className="settings-nav-item" onClick={onManageMenus}><span aria-hidden="true">▦</span>Menu</button>}
        </nav>
        <div className="settings-content">
          {section === 'profile' && <ProfileSection me={me} onProfileChange={onProfileChange} />}
          {section === 'staff' && owner && <StaffSection me={me} />}
        </div>
      </div>
    </div>
  );
}
