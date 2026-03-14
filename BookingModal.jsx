import { useState } from 'react';

export default function BookingModal({ car, onConfirm, onClose, defaultStart, defaultEnd }) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(defaultStart || today);
  const [endDate, setEndDate] = useState(defaultEnd || tomorrow);
  const [loading, setLoading] = useState(false);

  const days = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000));
  const total = car.price * days;

  async function handleConfirm() {
    if (new Date(endDate) <= new Date(startDate)) {
      alert('Дата повернення має бути після дати початку');
      return;
    }
    setLoading(true);
    await onConfirm({ startDate, endDate });
    setLoading(false);
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '1.2rem' }}>
          БРОНЮВАННЯ
        </h2>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem', background: 'var(--gray)', borderRadius: '8px', overflow: 'hidden' }}>
          <img src={car.image} alt={car.name} style={{ width: 110, height: 75, objectFit: 'cover' }} />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>{car.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{car.price.toLocaleString()} грн/день</div>
          </div>
        </div>

        <div className="calendar-block">
          <div className="calendar-title">
            ОБЕРІТЬ ДАТИ
            <span className="calendar-days-badge">{days} {days === 1 ? 'ДЕНЬ' : 'ДНІВ'}</span>
          </div>
          <div className="calendar-row">
            <label className="calendar-label">
              <span>Початок оренди</span>
              <input
                type="date"
                className="calendar-input"
                value={startDate}
                min={today}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>
            <div className="calendar-arrow">→</div>
            <label className="calendar-label">
              <span>Кінець оренди</span>
              <input
                type="date"
                className="calendar-input"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--gray)', borderRadius: '8px', marginBottom: '1.2rem' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{days} × {car.price.toLocaleString()} грн</span>
          <strong style={{ color: 'var(--accent)', fontSize: '1.2rem' }}>= {total.toLocaleString()} грн</strong>
        </div>

        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleConfirm} disabled={loading}>
          {loading ? 'Обробка...' : '✓ Підтвердити бронювання'}
        </button>
      </div>
    </div>
  );
}
