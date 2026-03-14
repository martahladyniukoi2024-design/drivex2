import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function CarCard({ car, onBook, onAuthRequired }) {
  const { isAuthenticated } = useAuth();
  const [pulse, setPulse] = useState(false);

  function handleBook() {
    if (!isAuthenticated) { onAuthRequired(); return; }
    if (!car.available) return;
    setPulse(true);
    setTimeout(() => { setPulse(false); onBook(car); }, 400);
  }

  const fuelIcon = { 'Бензин': '⛽', 'Дизель': '🛢️', 'Гібрид': '🌿', 'Електро': '⚡' };

  return (
    <div className="car-card">
      <div className="car-img-wrap">
        <img src={car.image} alt={car.name} loading="lazy" />
        <span className={`car-badge ${!car.available ? 'unavailable' : ''}`}>
          {car.available ? 'ДОСТУПНИЙ' : 'ЗАЙНЯТИЙ'}
        </span>
      </div>
      <div className="car-info">
        <div className="car-model">{car.name}</div>
        <div className="car-specs">
          <span className="car-spec">⚙️ {car.transmission}</span>
          <span className="car-spec">{fuelIcon[car.fuel] || '⛽'} {car.fuel}</span>
          <span className="car-spec">👤 {car.seats} місць</span>
          <span className="car-spec">📅 {car.year}</span>
        </div>
        <div className="car-footer">
          <div className="car-price">
            {car.price.toLocaleString()} <small>грн/день</small>
          </div>
          <button
            className={`btn-book ${pulse ? 'btn-book--pulse' : ''} ${!car.available ? 'btn-book--booked' : ''}`}
            onClick={handleBook}
            disabled={!car.available}
          >
            {!car.available ? '✓ Зайнято' : isAuthenticated ? 'Забронювати' : '🔒 Забронювати'}
          </button>
        </div>
      </div>
    </div>
  );
}
