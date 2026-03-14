import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthForms({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', confirmPassword: '' });

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  function switchMode(m) {
    setMode(m);
    setError('');
    setForm({ email: '', password: '', name: '', confirmPassword: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!form.name.trim()) return setError("Введіть ваше ім'я");
      if (form.password.length < 6) return setError('Пароль має містити мінімум 6 символів');
      if (form.password !== form.confirmPassword) return setError('Паролі не співпадають');
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email.trim(), form.password);
      } else {
        await register(form.email.trim(), form.password, form.name.trim());
      }
      onClose();
    } catch (err) {
      console.error(err.code, err.message);
      const msgs = {
        'auth/user-not-found': 'Користувача не знайдено',
        'auth/wrong-password': 'Невірний пароль',
        'auth/invalid-credential': 'Невірний email або пароль',
        'auth/email-already-in-use': 'Цей email вже використовується',
        'auth/invalid-email': 'Некоректний формат email',
        'auth/weak-password': 'Пароль занадто слабкий',
        'auth/too-many-requests': 'Забагато спроб. Спробуйте пізніше',
        'auth/network-request-failed': 'Помилка мережі. Перевірте інтернет',
        'auth/operation-not-allowed': 'Авторизація через email не увімкнена в Firebase',
      };
      setError(msgs[err.code] || `Помилка: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-logo">Drive<span>X</span></div>

        <div className="modal-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Вхід</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Реєстрація</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {mode === 'register' && (
            <div className="field">
              <label>ІМ'Я</label>
              <input type="text" value={form.name} onChange={set('name')} placeholder="Іван Петренко" required />
            </div>
          )}
          <div className="field">
            <label>EMAIL</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="email@example.com" required />
          </div>
          <div className="field">
            <label>ПАРОЛЬ</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="Мінімум 6 символів" required />
          </div>
          {mode === 'register' && (
            <div className="field">
              <label>ПІДТВЕРДЖЕННЯ ПАРОЛЮ</label>
              <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Повторіть пароль" required />
            </div>
          )}

          {error && <div className="modal-error">⚠ {error}</div>}

          <button type="submit" className="btn btn-primary modal-submit" disabled={loading}>
            {loading ? 'Зачекайте...' : mode === 'login' ? 'Увійти' : 'Зареєструватися'}
          </button>
        </form>

        <p className="modal-switch">
          {mode === 'login' ? 'Немає акаунта? ' : 'Вже є акаунт? '}
          <button onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Зареєструватися' : 'Увійти'}
          </button>
        </p>
      </div>
    </div>
  );
}
