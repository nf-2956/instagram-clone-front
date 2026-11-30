import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PiArrowLeft, PiChecks, PiPaperPlaneRight } from 'react-icons/pi';
import { api } from '../../api/client';
import { getSocket } from '../../api/socket';
import UserAvatar from '../UserAvatar';
import PresenceAvatar from './PresenceAvatar';
import { presenceText } from '../../utils/time';

const PAGE = 30;
const TYPING_SEND_MS = 2000;
const TYPING_SHOW_MS = 3000;
const sameId = (a, b) => a && b && String(a) === String(b);
const clock = (value) => new Date(value).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
const dayLabel = (value) => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (date.toDateString() === today.toDateString()) return 'Bugun';
  if (date.toDateString() === yesterday.toDateString()) return 'Kecha';
  return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' });
};

// One open conversation: history (REST), live messages, typing and read receipts (Socket.IO)
const ChatThread = ({ conversation, me, onBack, onMessage, onRead }) => {
  const [messages, setMessages] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const keepScroll = useRef(null);
  const lastTypingSent = useRef(0);
  const typingTimer = useRef(null);
  const id = conversation._id;
  const other = conversation.user;

  const markRead = useCallback(() => {
    api.patch(`/chats/${id}/read`).then(() => onRead?.()).catch(() => {});
  }, [id, onRead]);

  // first page
  useEffect(() => {
    let ignore = false;
    setMessages(null);
    setError('');
    setTyping(false);
    api.get(`/chats/${id}/messages?limit=${PAGE}`)
      .then((data) => {
        if (ignore) return;
        setMessages(data.messages);
        setHasMore(data.hasMore);
        markRead();
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [id, markRead]);

  // live events for this conversation
  useEffect(() => {
    const socket = getSocket();
    const onNew = ({ conversationId, message }) => {
      if (!sameId(conversationId, id)) return;
      setMessages((current) => {
        if (!current) return current;
        if (current.some((item) => sameId(item._id, message._id))) return current;
        // my own message from another tab replaces nothing; from this tab the ack already added it
        return [...current, message];
      });
      if (!sameId(message.sender, me._id)) {
        setTyping(false);
        markRead();
      }
    };
    const onTyping = ({ conversationId }) => {
      if (!sameId(conversationId, id)) return;
      setTyping(true);
      window.clearTimeout(typingTimer.current);
      typingTimer.current = window.setTimeout(() => setTyping(false), TYPING_SHOW_MS);
    };
    const onRead = ({ conversationId }) => {
      if (!sameId(conversationId, id)) return;
      setMessages((current) => current?.map((item) => (sameId(item.sender, me._id) ? { ...item, read: true } : item)));
    };
    socket.on('message:new', onNew);
    socket.on('typing', onTyping);
    socket.on('chat:read', onRead);
    return () => {
      socket.off('message:new', onNew);
      socket.off('typing', onTyping);
      socket.off('chat:read', onRead);
      window.clearTimeout(typingTimer.current);
    };
  }, [id, me._id, markRead]);

  // stick to the bottom on new messages; keep position when older ones are prepended
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !messages) return;
    if (keepScroll.current !== null) {
      el.scrollTop = el.scrollHeight - keepScroll.current;
      keepScroll.current = null;
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, typing]);

  const loadOlder = async () => {
    if (!messages?.length || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const data = await api.get(`/chats/${id}/messages?limit=${PAGE}&before=${encodeURIComponent(messages[0].createdAt)}`);
      keepScroll.current = scrollRef.current.scrollHeight - scrollRef.current.scrollTop;
      setMessages((current) => [...data.messages, ...current]);
      setHasMore(data.hasMore);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingOlder(false);
    }
  };

  const onType = (event) => {
    setText(event.target.value);
    const now = Date.now();
    if (now - lastTypingSent.current > TYPING_SEND_MS) {
      lastTypingSent.current = now;
      getSocket().emit('typing', { conversationId: id });
    }
  };

  const send = (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const tempId = `temp-${Date.now()}`;
    const pending = { _id: tempId, conversation: id, sender: me._id, text: body, read: false, createdAt: new Date().toISOString(), pending: true };
    setMessages((current) => [...(current || []), pending]);
    setText('');
    getSocket().timeout(10000).emit('message:send', { conversationId: id, text: body }, (err, res) => {
      if (err || res?.error) {
        setMessages((current) => current.map((item) => (item._id === tempId ? { ...item, pending: false, failed: true } : item)));
        toast.error(res?.error || 'Xabar yuborilmadi. Internetni tekshiring.');
        return;
      }
      setMessages((current) => {
        const withoutDup = current.filter((item) => !sameId(item._id, res.message._id));
        return withoutDup.map((item) => (item._id === tempId ? res.message : item));
      });
      onMessage?.();
    });
  };

  const lastOwn = messages ? [...messages].reverse().find((item) => sameId(item.sender, me._id)) : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-base-300 px-3 sm:px-5">
        <button type="button" onClick={onBack} aria-label="Suhbatlar ro‘yxatiga qaytish" className="btn btn-circle btn-ghost btn-sm md:hidden">
          <PiArrowLeft size={20} />
        </button>
        <Link to={`/profile/${other?.username}`} className="flex min-w-0 items-center gap-3">
          <PresenceAvatar user={other} size={40} />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{other?.username}</span>
            <span className={`block truncate text-xs ${typing || other?.online ? 'text-accent' : 'text-base-content/55'}`}>
              {typing ? 'yozmoqda…' : presenceText(other)}
            </span>
          </span>
        </Link>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
        {error && <p role="alert" className="rounded-2xl bg-error/10 p-4 text-sm text-error">{error}</p>}
        {!messages && !error && (
          <div className="space-y-3" aria-label="Xabarlar yuklanmoqda">
            <div className="skeleton h-10 w-48 rounded-2xl" />
            <div className="skeleton ml-auto h-10 w-40 rounded-2xl" />
            <div className="skeleton h-10 w-56 rounded-2xl" />
          </div>
        )}
        {hasMore && (
          <div className="mb-4 text-center">
            <button type="button" onClick={loadOlder} disabled={loadingOlder} className="btn btn-ghost btn-xs border border-base-300">
              {loadingOlder && <span className="loading loading-spinner loading-xs" />} Oldingi xabarlar
            </button>
          </div>
        )}
        {messages?.length === 0 && (
          <div className="grid h-full place-content-center justify-items-center gap-3 text-center">
            <UserAvatar user={other} size={72} />
            <p className="font-semibold">{other?.username}</p>
            <p className="text-sm text-base-content/60">Birinchi xabarni yozing.</p>
          </div>
        )}
        <ul className="flex flex-col gap-1">
          {messages?.map((message, index) => {
            const mine = sameId(message.sender, me._id);
            const prev = messages[index - 1];
            const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(message.createdAt).toDateString();
            const grouped = prev && !newDay && sameId(prev.sender, message.sender);
            return (
              <li key={message._id} className="contents">
                {newDay && (
                  <span className="my-3 self-center rounded-full bg-base-200 px-3 py-1 text-xs text-base-content/60">{dayLabel(message.createdAt)}</span>
                )}
                <div className={`flex ${mine ? 'justify-end' : 'justify-start'} ${grouped ? '' : 'mt-2'}`}>
                  <div
                    className={`max-w-[78%] break-words rounded-3xl px-4 py-2 text-[15px] leading-snug ${
                      mine
                        ? `bg-primary text-primary-content ${grouped ? 'rounded-tr-lg' : ''}`
                        : `bg-base-200 ${grouped ? 'rounded-tl-lg' : ''}`
                    } ${message.pending ? 'opacity-60' : ''} ${message.failed ? 'ring-2 ring-error' : ''}`}
                    title={clock(message.createdAt)}
                  >
                    {message.text}
                    <span className={`ml-2 inline-block align-bottom text-[10px] ${mine ? 'text-primary-content/60' : 'text-base-content/45'}`}>
                      {clock(message.createdAt)}
                    </span>
                  </div>
                </div>
                {mine && message === lastOwn && !message.pending && (
                  <span className="mr-1 flex items-center justify-end gap-1 text-[11px] text-base-content/50">
                    {message.failed ? 'Yuborilmadi' : message.read ? <><PiChecks size={13} className="text-accent" /> O‘qildi</> : 'Yuborildi'}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {typing && (
          <div className="mt-2 flex">
            <span className="flex gap-1 rounded-3xl bg-base-200 px-4 py-3" aria-label="yozmoqda">
              <span className="h-2 w-2 animate-bounce rounded-full bg-base-content/40 [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-base-content/40 [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-base-content/40" />
            </span>
          </div>
        )}
      </div>

      <form onSubmit={send} className="shrink-0 border-t border-base-300 p-3 sm:px-5">
        <div className="flex h-12 items-center rounded-full border border-base-300 bg-base-200/60 pl-5 pr-1.5 focus-within:border-accent">
          <input
            value={text}
            onChange={onType}
            maxLength={1000}
            placeholder="Xabar yozing…"
            aria-label="Xabar"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-base-content/45"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Yuborish"
            className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-content transition active:scale-90 disabled:opacity-30"
          >
            <PiPaperPlaneRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatThread;
