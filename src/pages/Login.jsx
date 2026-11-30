import { useState } from 'react';
import { PiArrowRightBold, PiEnvelopeSimple, PiLockSimple, PiWarningCircle } from 'react-icons/pi';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginRequest } from '../api/auth';
import AuthField from '../components/AuthField';
import PasswordToggle from '../components/PasswordToggle';
import { loginSuccess } from '../store/authSlice';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await loginRequest({ email: form.email.trim(), password: form.password });
      dispatch(loginSuccess({ user: data.user, token: data.token || null }));
      toast.success(`Xush kelibsiz, ${data.user.username}`);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Xush kelibsiz</h1>
        <p className="mt-1 text-sm text-base-content/70">Davom etish uchun hisobingizga kiring.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthField
          id="email"
          icon={PiEnvelopeSimple}
          label="Email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="ali@mail.uz"
          autoComplete="email"
          required
        />
        <AuthField
          id="password"
          icon={PiLockSimple}
          label="Parol"
          type={showPassword ? 'text' : 'password'}
          name="password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
          trailing={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword(!showPassword)} />}
        />

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">
            <PiWarningCircle className="mt-0.5 shrink-0" size={16} />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary mt-2 h-12 w-full text-base"
        >
          {loading && <span className="loading loading-spinner loading-sm" />}
          Kirish
          {!loading && <PiArrowRightBold size={18} />}
        </button>
      </form>

      <div className="divider my-6 text-xs text-base-content/50">yoki</div>
      <p className="text-center text-sm text-base-content/70">
        Hisobingiz yo'qmi?{' '}
        <Link to="/register" className="font-semibold text-accent underline-offset-4 hover:underline">
          Ro'yxatdan o'ting
        </Link>
      </p>
    </div>
  );
};

export default Login;
