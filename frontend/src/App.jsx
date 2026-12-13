import { useEffect, useState } from 'react';
import { api } from './api';
import Pos from './pages/Pos';
import Menus from './pages/Menus';
import Report from './pages/Report';
import Settings from './pages/Settings';
import ToastHost, { notify } from './toast';

const onboardingSlides = [
  { type: 'logo', text: 'Kedai lebih mudah, pelanggan lebih dekat.' },
  { image: '/splash-register.png', text: 'Easier transactions, growing business' },
  { image: '/splash-people.png', text: 'Welcome to Mencaritea POS! Enjoy fast and accurate transactions.' },
];

function Onboarding({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const current = onboardingSlides[slide];
  function next() {
    if (slide < onboardingSlides.length - 1) setSlide(value => value + 1);
    else onComplete();
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-content">
        {current.type === 'logo'
          ? <img className="onboarding-logo" src="/mencaritea-logo.png" alt="Mencaritea" />
          : <img className="onboarding-illustration" src={current.image} alt="" />}
        {current.text && <p className="onboarding-copy">{current.text}</p>}
        <div className={`onboarding-indicators ${current.type === 'logo' ? 'first-slide' : ''}`} aria-label={`Slide ${slide + 1} dari ${onboardingSlides.length}`}>
          {onboardingSlides.map((item, index) => <span key={index} className={index === slide ? 'active' : ''} />)}
        </div>
      </div>
      <button
        type="button"
        className="onboarding-next"
        onClick={next}
        aria-label={slide === onboardingSlides.length - 1 ? 'Lanjut ke login' : 'Slide berikutnya'}
      >›</button>
    </main>
  );
}

function Login({ onLogin }) {
  const [f, setF] = useState({ email: '', password: '' }), [err, setErr] = useState('');
  async function go(e) {
    e.preventDefault(); setErr('');
    try { const d = await api('/login', { method: 'POST', body: f }); localStorage.setItem('token', d.token); onLogin(d.user); }
    catch (x) { setErr(x.message); }
  }
  return (
    <div className="login-page">
      <aside className="login-brand">
        <div className="login-brand-content">
          <img className="login-logo" src="/mencaritea-logo.png" alt="Mencaritea" />
          <img className="login-brand-illustration" src="/splash-people.png" alt="" />
          <div className="login-brand-message"><span />Mencaritea POS · Transaksi lebih mudah</div>
        </div>
      </aside>
      <main className="login-panel">
        <form onSubmit={go} className="login-card">
          <div className="login-heading">
            <h2>LOGIN</h2>
            <p>Silakan masuk ke akun Anda.</p>
          </div>
          <div className="login-field">
            <label htmlFor="email">Email</label>
            <input id="email" className="form-control" type="email" placeholder="nama@email.com" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required />
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input id="password" className="form-control" type="password" placeholder="Masukkan password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required />
          </div>
          {err && <div className="error-message">{err}</div>}
          <button className="primary-button login-button">Masuk</button>
          <div className="login-access-note"><span>Pemilik</span><span>Kasir</span><small>Akses akun resmi Mencaritea</small></div>
        </form>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false), [tab, setTab] = useState('pos');
  const [showOnboarding, setShowOnboarding] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api('/me').then(setUser).catch(() => {}).finally(() => setReady(true));
  }, []);
  if (!ready) return <><div className="loading-screen">Memuat Mencaritea…</div><ToastHost /></>;
  if (!user && showOnboarding) return (
    <>
      <Onboarding onComplete={() => setShowOnboarding(false)} />
      <ToastHost />
    </>
  );
  if (!user) return <><Login onLogin={value => { setUser(value); notify('Login berhasil. Selamat datang!'); }} /><ToastHost /></>;
  const owner = user.role === 'owner';
  const tabs = [
    ['pos', 'Kasir', '⌂'],
    ...(owner ? [['menus', 'Menu', '▦'], ['report', 'Laporan', '▤']] : []),
    ['settings', 'Pengaturan', '⚙'],
  ];
  const logout = async () => { try { await api('/logout', { method: 'POST' }); } catch {} localStorage.removeItem('token'); setUser(null); setTab('pos'); notify('Anda berhasil keluar.'); };
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">🍃</div>
          <div><strong>Mencaritea</strong><small>Point of Sale</small></div>
        </div>
        <div className="sidebar-section-title">MENU UTAMA</div>
        <nav className="sidebar-nav" aria-label="Navigasi utama">
          {tabs.map(([key, label, icon]) => (
            <button key={key} onClick={() => setTab(key)} className={`sidebar-link ${tab === key ? 'active' : ''}`} aria-current={tab === key ? 'page' : undefined}>
              <span className="sidebar-icon" aria-hidden="true">{icon}</span><span>{label}</span>
              {key === 'pos' && <span className="sidebar-link-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button type="button" className="sidebar-profile sidebar-profile-button" onClick={() => setTab('settings')} aria-label="Buka pengaturan profil">
            <div className="profile-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div className="sidebar-user-copy"><strong>{user.name}</strong><small>{owner ? 'Pemilik' : 'Kasir'}</small></div>
          </button>
          <button onClick={logout} className="sidebar-logout"><span aria-hidden="true">↗</span> Keluar</button>
        </div>
      </aside>
      <div className="app-content-area">
        <header className="topbar">
          <div>
            <div className="topbar-eyebrow">MENCARITEA POS</div>
            <div className="topbar-greeting">Selamat datang, <strong>{user.name}</strong></div>
          </div>
          <div className="topbar-date"><span className="topbar-date-icon">◷</span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </header>
        <main className="main-content">
          <div hidden={tab !== 'pos'}>
            <Pos user={user} active={tab === 'pos'} />
          </div>
          {owner && tab === 'menus' && <Menus />}
          {owner && tab === 'report' && <Report />}
          {tab === 'settings' && <Settings me={user} owner={owner} onProfileChange={setUser} onManageMenus={() => setTab('menus')} />}
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
