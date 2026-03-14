export default function BookingCard({ booking, onCancel }) {
  const start = booking.startDate ? new Date(booking.startDate).toLocaleDateString('uk-UA') : '—';
  const end = booking.endDate ? new Date(booking.endDate).toLocaleDateString('uk-UA') : '—';
  const days = booking.startDate && booking.endDate
    ? Math.max(1, Math.ceil((new Date(booking.endDate) - new Date(booking.startDate)) / 86400000))
    : 1;
  const total = (booking.carPrice || 0) * days;

  return (
    <div className="booking-card">
      <div>
        <div className="booking-model">{booking.carName}</div>
        <div className="booking-dates">
          📅 {start} → {end} · {days} {days === 1 ? 'день' : 'днів'}
        </div>
        {booking.status === 'active'
          ? <span className="booking-status">Активне</span>
          : <span className="booking-status" style={{ background: 'rgba(100,100,100,0.1)', color: '#666', borderColor: 'rgba(100,100,100,0.2)' }}>Скасовано</span>
        }
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="booking-total">{total.toLocaleString()} грн</div>
        {booking.status === 'active' && (
          <button className="booking-remove" onClick={() => onCancel(booking.id, booking.carId)}>
            Скасувати
          </button>
        )}
      </div>
    </div>
  );
}
