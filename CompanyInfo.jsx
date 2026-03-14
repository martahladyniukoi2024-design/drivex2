export default function CompanyInfo() {
  const features = [
    { icon: '🚗', title: 'Великий автопарк', desc: 'Понад 50 авто різних класів' },
    { icon: '🛡️', title: 'Повне страхування', desc: 'Включено у вартість оренди' },
    { icon: '📍', title: 'Доставка авто', desc: 'До вашого місця розташування' },
    { icon: '🕐', title: 'Підтримка 24/7', desc: 'Завжди на зв\'язку на дорозі' },
    { icon: '💳', title: 'Будь-яка оплата', desc: 'Готівка, картка, онлайн' },
    { icon: '✅', title: 'Без прихованих платежів', desc: 'Прозора ціна з першого дня' },
  ];

  return (
    <div className="about-grid">
      <div className="about-text">
        <p>
          DriveX — провідна платформа оренди автомобілів в Україні. Ми пропонуємо
          сучасні автомобілі преміум- та економ-класів для будь-яких потреб.
        </p>
        <p>
          Кожен автомобіль проходить технічне обслуговування перед орендою.
          Ми гарантуємо надійність та комфорт вашої подорожі.
        </p>
        <div className="features-heading">Чому обирають нас</div>
        <div className="features-list">
          {features.map((f, i) => (
            <div key={i} className="feature-item">
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-body">
                <strong>{f.title}</strong>
                <span>{f.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="contact-box">
          <h3>Контакти</h3>
          {[
            { icon: '📞', label: 'Телефон', val: '+380 44 123-45-67' },
            { icon: '✉️', label: 'Email', val: 'info@drivex.ua' },
            { icon: '📍', label: 'Адреса', val: 'вул. Хрещатик, 1, Київ' },
            { icon: '🕘', label: 'Графік', val: 'Пн–Нд: 08:00 – 22:00' },
          ].map((c, i) => (
            <div key={i} className="contact-item">
              <span className="contact-icon">{c.icon}</span>
              <div>
                <span className="contact-meta">{c.label}</span>
                {c.val}
              </div>
            </div>
          ))}
          <div className="map-box">
            <div className="pin">📍</div>
            <span>вул. Хрещатик, 1, Київ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
