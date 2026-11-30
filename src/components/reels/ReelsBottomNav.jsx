import { NavLink } from 'react-router-dom';
import { PiChatCircle, PiHouse, PiMagnifyingGlass, PiPlayCircleFill, PiUser } from 'react-icons/pi';

const items = [
  { label: 'Bosh sahifa', to: '/', icon: PiHouse },
  { label: 'Reels', to: '/reels', icon: PiPlayCircleFill },
  { label: 'Chat', to: '/chat', icon: PiChatCircle },
  { label: 'Qidiruv', to: '/search', icon: PiMagnifyingGlass },
  { label: 'Profil', to: '/profile', icon: PiUser },
];

const ReelsBottomNav = () => (
  <nav
    aria-label="Asosiy navigatsiya"
    className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/10 bg-black px-2 pb-[env(safe-area-inset-bottom)] pt-2.5 md:hidden"
  >
    {items.map(({ label, to, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/'}
        aria-label={label}
        className={({ isActive }) =>
          `transition active:scale-90 ${
            isActive ? 'text-white' : 'text-white/50 hover:text-white/85'
          }`
        }
      >
        {({ isActive }) => <Icon size={24} className={isActive ? 'text-primary' : ''} />}
      </NavLink>
    ))}
  </nav>
);

export default ReelsBottomNav;
