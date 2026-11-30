import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { getSocket } from '../api/socket';

const UnreadContext = createContext({ notifications: 0, chats: 0, refresh: () => {} });

const POLL_MS = 30000;

// Unread badges for the nav: notifications (polled) and chat messages (socket + REST).
export const UnreadProvider = ({ children }) => {
  const { pathname } = useLocation();
  const [notifications, setNotifications] = useState(0);
  const [chats, setChats] = useState(0);

  const refresh = useCallback(async () => {
    const [n, c] = await Promise.allSettled([
      api.get('/notifications/unread-count'),
      api.get('/chats/unread-count'),
    ]);
    if (n.status === 'fulfilled') setNotifications(n.value.count);
    if (c.status === 'fulfilled') setChats(c.value.count);
  }, []);

  // on every page change + every 30 s
  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  useEffect(() => {
    const timer = window.setInterval(refresh, POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  // a new chat message: re-count (the chat page marks messages read itself)
  useEffect(() => {
    const socket = getSocket();
    let timer;
    // wait a moment: an open chat marks the new message read first
    const onMessage = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 900);
    };
    socket.on('message:new', onMessage);
    socket.on('chat:read', onMessage);
    return () => {
      window.clearTimeout(timer);
      socket.off('message:new', onMessage);
      socket.off('chat:read', onMessage);
    };
  }, [refresh]);

  const value = useMemo(() => ({ notifications, chats, refresh, setNotifications }), [notifications, chats, refresh]);
  return <UnreadContext.Provider value={value}>{children}</UnreadContext.Provider>;
};

export const useUnread = () => useContext(UnreadContext);

// Small red counter in the corner of a nav icon
export const Badge = ({ count, className = '' }) => {
  if (!count) return null;
  return (
    <span
      className={`pointer-events-none absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-error px-1 text-[10px] font-bold leading-none text-error-content ring-2 ring-base-100 ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};
