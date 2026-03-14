import { useAuth } from '../context/AuthContext';

export default function HomePage({ onNavigate, onAuthRequired }) {
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">Платформа оренди авто №1</span>
          <h1>
            ОРЕНДА<br />
            АВТО<br />
            <em>НОВОГО</em><br />
            РІВНЯ
          </h1>
          <p>
            Преміум автомобілі для будь-яких потреб. Бронюйте онлайн — отримуйте миттєво.
            {isAuthenticated && ` Ласкаво просимо, ${user.displayName || user.email.split('@')[0]}!`}
          </p>
          <div className="hero-btns">
            <button className="btn btn-primary" onClick={() => onNavigate('cars')}>
              Переглянути автомобілі
            </button>
            {!isAuthenticated && (
              <button className="btn btn-outline" onClick={onAuthRequired}>
                Увійти / Реєстрація
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
