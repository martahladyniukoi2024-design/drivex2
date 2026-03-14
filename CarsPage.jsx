import { useState, useEffect } from 'react';
import CarCard from '../components/CarCard';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import { getCars, seedCars, createBooking, getBookedCarIds } from '../firebase/firestore';
import localCars from '../data/cars';

export default function CarsPage({ onAuthRequired }) {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingCar, setBookingCar] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [bookedIds, setBookedIds] = useState(new Set());
  const [checkingDates, setCheckingDates] = useState(false);

  // Дати пошуку
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [searchStart, setSearchStart] = useState(today);
  const [searchEnd, setSearchEnd] = useState(tomorrow);
  const [datesSelected, setDatesSelected] = useState(false);

  // Filters
  const [transmission, setTransmission] = useState('Всі');
  const [priceRange, setPriceRange] = useState('Всі');

  useEffect(() => {
    async function load() {
      try {
        await seedCars(localCars);
        const data = await getCars();
        setCars(data.length > 0 ? data : localCars);
      } catch {
        setCars(localCars);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSearchDates() {
    if (new Date(searchEnd) <= new Date(searchStart)) {
      alert('Дата повернення має бути після дати початку');
      return;
    }
    setCheckingDates(true);
    try {
      const ids = await getBookedCarIds(searchStart, searchEnd);
      setBookedIds(ids);
      setDatesSelected(true);
    } catch (e) {
      console.error(e);
    } finally {
      setCheckingDates(false);
    }
  }

  function handleResetDates() {
    setDatesSelected(false);
    setBookedIds(new Set());
    setSearchStart(today);
    setSearchEnd(tomorrow);
  }

  const searchDays = Math.max(1, Math.ceil((new Date(searchEnd) - new Date(searchStart)) / 86400000));

  // Filter logic
  const allFiltered = cars.filter(car => {
    if (transmission !== 'Всі' && car.transmission !== transmission) return false;
    if (priceRange === 'до 1000' && car.price >= 1000) return false;
    if (priceRange === '1000-2500' && (car.price < 1000 || car.price > 2500)) return false;
    if (priceRange === 'від 2500' && car.price <= 2500) return false;
    return true;
  });

  const displayed = [];
  let i = 0;
  while (i < allFiltered.length) {
    displayed.push(allFiltered[i]);
    i++;
  }

  // Розділяємо на доступні і зайняті якщо дати обрані
  const available = datesSelected ? displayed.filter(c => !bookedIds.has(c.id)) : displayed;
  const unavailable = datesSelected ? displayed.filter(c => bookedIds.has(c.id)) : [];

  async function handleBookingConfirm({ startDate, endDate }) {
    if (!user) return;
    try {
      await createBooking({
        userId: user.uid,
        carId: bookingCar.id,
        carName: bookingCar.name,
        carImage: bookingCar.image,
        carPrice: bookingCar.price,
        startDate,
        endDate,
      });
      setCars(prev => prev.map(c => c.id === bookingCar.id ? { ...c, available: false } : c));
      setBookedIds(prev => new Set([...prev, bookingCar.id]));
      setBookingCar(null);
      setSuccessMsg(`✓ Автомобіль "${bookingCar.name}" успішно заброньовано!`);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Booking error:', err);
      alert('Помилка при бронюванні. Спробуйте ще раз.');
    }
  }

  return (
    <section id="cars">
      <div className="section-inner">
        <div className="section-label">Наш автопарк</div>
        <h2 className="section-title">АВТОМОБІЛІ</h2>
        <div className="divider"></div>

        {successMsg && (
          <div style={{ padding: '12px 20px', background: 'rgba(52,200,80,0.1)', border: '1px solid rgba(52,200,80,0.3)', borderRadius: '8px', color: '#3dc85a', marginBottom: '1.5rem', fontWeight: 500 }}>
            {successMsg}
          </div>
        )}

        {/* Блок вибору дат */}
        <div style={{
          background: 'var(--gray)',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '2rem',
          border: datesSelected ? '1px solid var(--accent)' : '1px solid transparent',
        }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1rem' }}>
            🗓 Оберіть період оренди
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1, minWidth: 140 }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>Від</span>
              <input
                type="date"
                className="calendar-input"
                value={searchStart}
                min={today}
                onChange={e => { setSearchStart(e.target.value); setDatesSelected(false); }}
                style={{ width: '100%' }}
              />
            </label>
            <div style={{ color: 'var(--accent)', fontSize: '1.2rem', paddingBottom: '0.5rem' }}>→</div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1, minWidth: 140 }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>До</span>
              <input
                type="date"
                className="calendar-input"
                value={searchEnd}
                min={searchStart}
                onChange={e => { setSearchEnd(e.target.value); setDatesSelected(false); }}
                style={{ width: '100%' }}
              />
            </label>
            <button
              className="btn btn-primary"
              onClick={handleSearchDates}
              disabled={checkingDates}
              style={{ minWidth: 160, justifyContent: 'center' }}
            >
              {checkingDates ? 'Перевірка...' : datesSelected ? '✓ Оновити' : 'Показати доступні'}
            </button>
            {datesSelected && (
              <button className="btn btn-outline" onClick={handleResetDates} style={{ minWidth: 100, justifyContent: 'center' }}>
                Скинути
              </button>
            )}
          </div>
          {datesSelected && (
            <div style={{ marginTop: '0.8rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
              Показано доступність на <strong style={{ color: 'var(--text)' }}>{searchDays} {searchDays === 1 ? 'день' : 'днів'}</strong> — з {searchStart} по {searchEnd}
            </div>
          )}
        </div>

        {/* Filters */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Трансмісія</div>
          <div className="filter-bar">
            {['Всі', 'Автомат', 'Механіка'].map(opt => (
              <button key={opt} className={`filter-btn ${transmission === opt ? 'active' : ''}`} onClick={() => setTransmission(opt)}>{opt}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Ціна (грн/день)</div>
          <div className="filter-bar">
            {['Всі', 'до 1000', '1000-2500', 'від 2500'].map(opt => (
              <button key={opt} className={`filter-btn ${priceRange === opt ? 'active' : ''}`} onClick={() => setPriceRange(opt)}>{opt}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--muted)' }}>Завантаження...</div>
        ) : !datesSelected ? (
          // Якщо дати не обрані — показуємо всі авто
          displayed.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚗</div>
              <p>Автомобілів не знайдено за фільтрами</p>
            </div>
          ) : (
            <div className="cars-grid">
              {displayed.map(car => (
                <CarCard key={car.id} car={car} onBook={setBookingCar} onAuthRequired={onAuthRequired} />
              ))}
            </div>
          )
        ) : (
          // Якщо дати обрані — показуємо доступні і зайняті окремо
          <>
            {available.length > 0 && (
              <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '2px', color: '#3dc85a', textTransform: 'uppercase', marginBottom: '1rem' }}>
                  ✓ Доступні ({available.length})
                </div>
                <div className="cars-grid">
                  {available.map(car => (
                    <CarCard
                      key={car.id}
                      car={{ ...car, available: true }}
                      onBook={(c) => {
                        setBookingCar({ ...c, startDate: searchStart, endDate: searchEnd });
                      }}
                      onAuthRequired={onAuthRequired}
                    />
                  ))}
                </div>
              </div>
            )}
            {unavailable.length > 0 && (
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '2px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>
                  ✕ Зайняті на цей період ({unavailable.length})
                </div>
                <div className="cars-grid" style={{ opacity: 0.45 }}>
                  {unavailable.map(car => (
                    <CarCard
                      key={car.id}
                      car={{ ...car, available: false }}
                      onBook={() => {}}
                      onAuthRequired={onAuthRequired}
                    />
                  ))}
                </div>
              </div>
            )}
            {available.length === 0 && unavailable.length === 0 && (
              <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚗</div>
                <p>Автомобілів не знайдено за фільтрами</p>
              </div>
            )}
          </>
        )}
      </div>

      {bookingCar && (
        <BookingModal
          car={bookingCar}
          onConfirm={handleBookingConfirm}
          onClose={() => setBookingCar(null)}
          defaultStart={datesSelected ? searchStart : undefined}
          defaultEnd={datesSelected ? searchEnd : undefined}
        />
      )}
    </section>
  );
}
