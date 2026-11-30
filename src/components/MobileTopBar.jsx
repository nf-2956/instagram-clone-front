import { Link, NavLink } from 'react-router-dom';
import { PiBell, PiBellFill, PiChatCircle, PiChatCircleFill } from 'react-icons/pi';
import Logo from './Logo';
import { Badge, useUnread } from '../context/UnreadContext';

const iconLink = ({ isActive }) =>
  `grid h-10 w-10 place-items-center rounded-full transition-colors ${isActive ? 'bg-primary text-primary-content' : 'hover:bg-base-200'}`;

// Phone only: logo + notifications + chat
const MobileTopBar = () => {
  const unread = useUnread();
  return (
  <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-base-300 bg-base-100/95 px-4 backdrop-blur md:hidden">
    <Link to="/" aria-label="Vibly bosh sahifa">
      <Logo size={28} />
    </Link>
    <div className="flex items-center gap-1">
      <NavLink to="/notifications" aria-label="Bildirishnomalar" className={iconLink}>
        {({ isActive }) => <span className="relative">{isActive ? <PiBellFill size={22} /> : <PiBell size={22} />}<Badge count={unread.notifications} /></span>}
      </NavLink>
      <NavLink to="/chat" aria-label="Chat" className={iconLink}>
        {({ isActive }) => <span className="relative">{isActive ? <PiChatCircleFill size={22} /> : <PiChatCircle size={22} />}<Badge count={unread.chats} /></span>}
      </NavLink>
    </div>
  </header>
  );
};

export default MobileTopBar;
