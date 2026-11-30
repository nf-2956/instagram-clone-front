import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { navItems } from '../constants/navItems';
import UserAvatar from './UserAvatar';

// Phone: bottom bar with the main sections + profile. Notifications and chat are in MobileTopBar.
const BottomNav = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-base-300 bg-base-100/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {navItems
        .filter((item) => item.mobile)
        .map(({ label, to, icon: Icon, activeIcon: ActiveIcon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `grid h-14 w-12 place-items-center transition-transform active:scale-90 ${
                isActive ? 'text-base-content' : 'text-base-content/55'
              }`
            }
          >
            {({ isActive }) => (
              <span className={`grid h-9 w-11 place-items-center rounded-full ${isActive ? 'bg-primary text-primary-content' : ''}`}>
                {isActive ? <ActiveIcon size={22} /> : <Icon size={22} />}
              </span>
            )}
          </NavLink>
        ))}
      <NavLink to="/profile" end aria-label="Profil" className="grid h-14 w-12 place-items-center">
        {({ isActive }) => (
          <span className={`rounded-full ring-2 ring-offset-2 ring-offset-base-100 ${isActive ? 'ring-primary' : 'ring-transparent'}`}>
            <UserAvatar user={user} size={26} />
          </span>
        )}
      </NavLink>
    </nav>
  );
};

export default BottomNav;
