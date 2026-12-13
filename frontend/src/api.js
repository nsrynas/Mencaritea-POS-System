import { notify } from './toast';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const STORAGE_BASE = BASE.replace(/\/api\/?$/, '') + '/storage/';
export const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const imageUrl = path => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return STORAGE_BASE + path.replace(/^\/+/, '');
};
export async function api(path, { method = 'GET', body } = {}) {
  const t = localStorage.getItem('token');
  const isFormData = body instanceof FormData;
  const headers = { Accept: 'application/json', ...(t && { Authorization: 'Bearer ' + t }) };
  if (!isFormData) headers['Content-Type'] = 'application/json';
  let r;
  try {
    r = await fetch(BASE + path, { method, headers, body: body && (isFormData ? body : JSON.stringify(body)) });
  } catch {
    notify('Tidak dapat terhubung ke server.', 'error');
    throw new Error('Tidak dapat terhubung ke server');
  }
  const d = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (r.status === 401 && t) {
    notify('Sesi login berakhir. Silakan masuk kembali.', 'error');
    localStorage.removeItem('token');
    location.reload();
  }
  if (!r.ok) {
    const message = d.message || 'Terjadi kesalahan';
    if (r.status !== 401) notify(message, 'error');
    throw new Error(message);
  }
  return d;
}
