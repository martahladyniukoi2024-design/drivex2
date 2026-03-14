import { useState, useEffect } from 'react';
import BookingCard from '../components/BookingCard';
import { useAuth } from '../context/AuthContext';
import { getUserBookings, cancelBooking } from '../firebase/firestore';

export default function BookingsPage({ onNavigate, onAuthRequired }) {
  const { user, isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    getUserBookings(user.uid).then(setBookings).catch(console.error).finally(() => setLoading(false));
  }, [user, isAuthenticated]);

  async function handleCancel(bookingId, carId) {
    if (!window.confirm('Скасувати бронювання?')) return;
    await cancelBooking(bookingId, carId);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b));
  }

  if (!isAuthenticated) {
    return (
      <section id="bookings">
        <div className="section-inner" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
          <h2 className="section-title">УВІЙДІТЬ В АКАУНТ</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem' }}>Щоб переглядати бронювання, необхідно авторизуватися</p>
          <button className="btn btn-primary" onClick={onAuthRequired}>Увійти / Зареєструватися</button>
        </div>
      </section>
    );
  }

  const active = bookings.filter(b => b.status === 'active');
  const cancelled = bookings.filter(b => b.status === 'cancelled');

  return (
    <section id="bookings">
      <div className="section-inner">
        <div className="section-label">Особистий кабінет</div>
        <h2 className="section-title">МОЇ БРОНЮВАННЯ</h2>
        <div className="divider"></div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>Завантаження...</div>
        ) : bookings.length === 0 ? (
          <div className="bookings-empty">
            <span className="ei">📋</span>
            <p>У вас ще немає бронювань</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => onNavigate('cars')}>
              Переглянути автомобілі
            </button>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '2px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>
                  Активні ({active.length})
                </div>
                <div className="bookings-list">
                  {active.map(b => <BookingCard key={b.id} booking={b} onCancel={handleCancel} />)}
                </div>
              </div>
            )}
            {cancelled.length > 0 && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '2px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>
                  Скасовані ({cancelled.length})
                </div>
                <div className="bookings-list">
                  {cancelled.map(b => <BookingCard key={b.id} booking={b} onCancel={handleCancel} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
