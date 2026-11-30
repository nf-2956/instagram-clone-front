import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import MobileTopBar from '../components/MobileTopBar';
import Sidebar from '../components/Sidebar';
import { UnreadProvider } from '../context/UnreadContext';

// Desktop: fixed 72px rail + page content. Phone: top bar + bottom bar.
// Reels is full-screen dark on phones, so the phone bars are hidden there.
const MainLayout = () => {
  const { pathname } = useLocation();
  const isReels = pathname === '/reels';

  return (
    <UnreadProvider>
    <div className={`min-h-[100dvh] text-base-content ${isReels ? 'bg-black' : 'bg-base-100'}`}>
      <Sidebar />
      {!isReels && <MobileTopBar />}
      <main className={`min-w-0 md:pl-[72px] ${isReels ? '' : 'pb-20 md:pb-0'}`}>
        <div className="mx-auto w-full max-w-6xl">
          <Outlet />
        </div>
      </main>
      {!isReels && <BottomNav />}
    </div>
    </UnreadProvider>
  );
};

export default MainLayout;
