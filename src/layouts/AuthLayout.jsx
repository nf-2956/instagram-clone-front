import { NavLink, Outlet } from 'react-router-dom';
import { PiCameraBold, PiChatCircleBold, PiClockCountdownBold, PiHeartBold } from 'react-icons/pi';
import Logo, { LogoMark } from '../components/Logo';

const features = [
  { icon: PiCameraBold, text: 'Suratlaringizni joylang' },
  { icon: PiClockCountdownBold, text: '24 soatlik istoriyalar' },
  { icon: PiHeartBold, text: 'Like va izohlar' },
  { icon: PiChatCircleBold, text: "Do'stlaringizni toping" },
];

const tabClass = ({ isActive }) =>
  `grid h-10 place-items-center rounded-full text-sm font-semibold transition-colors ${
    isActive ? 'bg-base-100 text-base-content shadow-sm' : 'text-base-content/60 hover:text-base-content'
  }`;

const AuthLayout = () => (
  <div className="grid min-h-[100dvh] bg-base-100 text-base-content lg:grid-cols-[1.05fr_1fr]">
    {/* Left: lime brand panel (desktop only) */}
    <section className="relative hidden overflow-hidden bg-primary p-12 text-primary-content lg:flex lg:flex-col">
      <span className="flex items-center gap-3 text-2xl font-bold tracking-tight">
        <LogoMark size={40} inverted />
        vibly
      </span>

      <div className="relative z-10 my-auto max-w-md">
        <h2 className="text-5xl font-bold leading-[1.05] tracking-tight xl:text-6xl">
          Kayfiyatingizni ulashing.
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-3">
          {features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-primary-content/10 p-3 text-sm font-medium">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-content text-primary">
                <Icon size={18} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 text-sm font-medium opacity-70">Mars IT nF-2956 o'quv loyihasi</p>

      {/* Oversized wordmark as a typographic backdrop */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-6 select-none text-[15rem] font-black leading-none tracking-tighter opacity-[0.07]"
      >
        vibly
      </span>
    </section>

    {/* Right: tabs + form */}
    <section className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-10 lg:hidden">
          <Logo size={36} />
        </div>

        <div role="tablist" className="mb-8 grid grid-cols-2 gap-1 rounded-full bg-base-200 p-1">
          <NavLink to="/login" role="tab" className={tabClass}>
            Kirish
          </NavLink>
          <NavLink to="/register" role="tab" className={tabClass}>
            Ro'yxatdan o'tish
          </NavLink>
        </div>

        <Outlet />
      </div>
    </section>
  </div>
);

export default AuthLayout;
