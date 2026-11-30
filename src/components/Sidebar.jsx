import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PiSignOut } from 'react-icons/pi';
import { toast } from 'react-toastify';
import { navItems } from '../constants/navItems';
import { logout } from '../store/authSlice';
import { LogoMark } from './Logo';
import UserAvatar from './UserAvatar';
import { Badge, useUnread } from '../context/UnreadContext';
import { closeSocket } from '../api/socket';

// Desktop: 72px icon rail on the left. Labels live in tooltips.
const railItem = ({ isActive }) =>
  `grid h-11 w-11 place-items-center rounded-2xl transition-[background-color,transform] duration-200 active:scale-95 ${
    isActive ? 'bg-primary text-primary-content' : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
  }`;

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const unread = useUnread();

  const handleLogout = () => {
    closeSocket();
    dispatch(logout());
    toast.info('Sessiya tugatildi');
    navigate('/login', { replace: true });
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col items-center border-r border-base-300 bg-base-100 py-5 md:flex">
      <NavLink to="/" aria-label="Vibly bosh sahifa" className="mb-8 transition-transform active:scale-95">
        <LogoMark size={40} />
      </NavLink>

      <nav className="flex flex-1 flex-col items-center gap-2">
        {navItems.map(({ label, to, icon: Icon, activeIcon: ActiveIcon, badge }) => (
          <div key={to} className="tooltip tooltip-right" data-tip={label}>
            <NavLink to={to} end={to === '/'} aria-label={label} className={railItem}>
              {({ isActive }) => (
                <span className="relative">
                  {isActive ? <ActiveIcon size={24} /> : <Icon size={24} />}
                  {badge && <Badge count={unread[badge]} />}
                </span>
              )}
            </NavLink>
          </div>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-3">
        <div className="tooltip tooltip-right" data-tip="Profil">
          <NavLink
            to="/profile"
            end
            aria-label="Profil"
            className={({ isActive }) =>
              `block rounded-full ring-2 ring-offset-2 ring-offset-base-100 transition-transform active:scale-95 ${
                isActive ? 'ring-primary' : 'ring-transparent'
              }`
            }
          >
            <UserAvatar user={user} size={36} />
          </NavLink>
        </div>
        <div className="tooltip tooltip-right" data-tip="Chiqish">
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Chiqish"
            className="grid h-11 w-11 place-items-center rounded-2xl text-base-content/60 transition-colors hover:bg-base-200 hover:text-error"
          >
            <PiSignOut size={22} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
