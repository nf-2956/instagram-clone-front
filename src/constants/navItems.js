import {
  PiBell,
  PiBellFill,
  PiChatCircle,
  PiChatCircleFill,
  PiHouse,
  PiHouseFill,
  PiMagnifyingGlass,
  PiMagnifyingGlassBold,
  PiPlayCircle,
  PiPlayCircleFill,
  PiPlusSquare,
  PiPlusSquareFill,
} from 'react-icons/pi';

// Icons: Phosphor (react-icons/pi) only. `activeIcon` is shown on the current page.
// `mobile: true` items also appear in the phone bottom bar. `badge` = key in useUnread().
export const navItems = [
  { label: 'Bosh sahifa', to: '/', icon: PiHouse, activeIcon: PiHouseFill, mobile: true },
  { label: 'Qidiruv', to: '/search', icon: PiMagnifyingGlass, activeIcon: PiMagnifyingGlassBold, mobile: true },
  { label: 'Reels', to: '/reels', icon: PiPlayCircle, activeIcon: PiPlayCircleFill, mobile: true },
  { label: 'Post yaratish', to: '/post', icon: PiPlusSquare, activeIcon: PiPlusSquareFill, mobile: true },
  { label: 'Bildirishnomalar', to: '/notifications', icon: PiBell, activeIcon: PiBellFill, badge: 'notifications' },
  { label: 'Chat', to: '/chat', icon: PiChatCircle, activeIcon: PiChatCircleFill, badge: 'chats' },
];
