import { useEffect, useState } from 'react';

let sequence = 0;

export function notify(message, type = 'success') {
  window.dispatchEvent(new CustomEvent('mencaritea-toast', {
    detail: { id: ++sequence, message, type },
  }));
}

export default function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    function add(event) {
      const item = event.detail;
      setItems(value => [...value, item]);
      window.setTimeout(() => {
        setItems(value => value.filter(current => current.id !== item.id));
      }, 4000);
    }
    window.addEventListener('mencaritea-toast', add);
    return () => window.removeEventListener('mencaritea-toast', add);
  }, []);

  return (
    <div className="toast-host" aria-live="polite" aria-atomic="true">
      {items.map(item => (
        <div key={item.id} className={`toast toast-${item.type}`}>
          <div className="toast-icon">{item.type === 'error' ? '!' : '✓'}</div>
          <span>{item.message}</span>
          <button type="button" aria-label="Tutup notifikasi" onClick={() => setItems(value => value.filter(current => current.id !== item.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
