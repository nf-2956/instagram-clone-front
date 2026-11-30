import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PiChatsCircle, PiMagnifyingGlass, PiNotePencil, PiX } from 'react-icons/pi';
import { api } from '../api/client';
import { getSocket } from '../api/socket';
import ChatThread from '../components/chat/ChatThread';
import PresenceAvatar from '../components/chat/PresenceAvatar';
import UserAvatar from '../components/UserAvatar';
import { useUnread } from '../context/UnreadContext';
import { timeShort } from '../utils/time';

const sameId = (a, b) => a && b && String(a) === String(b);
const byNewest = (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt);

// "Yangi xabar": pick a user to start a conversation with
const NewChat = ({ open, onClose, onPick }) => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const term = query.trim();
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = term ? await api.get(`/user/search?q=${encodeURIComponent(term)}`) : await api.get('/user/users');
        if (active) setUsers(data.users);
      } catch {
        if (active) setUsers([]);
      }
    }, term ? 300 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [open, query]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="new-chat-title" onClick={onClose}>
      <div className="flex max-h-[80dvh] w-full max-w-md flex-col rounded-t-3xl bg-base-100 shadow-2xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <h2 id="new-chat-title" className="text-lg font-semibold">Yangi xabar</h2>
          <button type="button" onClick={onClose} aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm"><PiX size={18} /></button>
        </div>
        <label className="mx-5 flex h-11 items-center gap-2 rounded-full bg-base-200 px-4 focus-within:ring-2 focus-within:ring-accent/40">
          <PiMagnifyingGlass size={18} className="text-base-content/55" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kimga yozamiz?" aria-label="Foydalanuvchi qidirish" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <ul className="mt-2 overflow-y-auto px-3 pb-4">
          {users === null && [0, 1, 2].map((key) => <li key={key} className="skeleton my-2 h-14 rounded-2xl" />)}
          {users?.length === 0 && <li className="p-6 text-center text-sm text-base-content/60">Hech kim topilmadi</li>}
          {users?.map((user) => (
            <li key={user._id}>
              <button type="button" onClick={() => onPick(user)} className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left hover:bg-base-200">
                <UserAvatar user={user} size={44} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{user.username}</span>
                  {user.fullName && <span className="block truncate text-sm text-base-content/60">{user.fullName}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const Chat = () => {
  const me = useSelector((state) => state.auth.user);
  const { refresh } = useUnread();
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState(null);
  const [error, setError] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const activeId = searchParams.get('c');
  const startWith = searchParams.get('user');
  const active = conversations?.find((item) => sameId(item._id, activeId));

  const load = useCallback(async () => {
    try {
      const data = await api.get('/chats');
      setConversations(data.conversations);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openWith = useCallback(async (userId) => {
    try {
      const { conversation } = await api.post('/chats', { userId });
      setConversations((current) => [conversation, ...(current || []).filter((item) => !sameId(item._id, conversation._id))]);
      setSearchParams({ c: conversation._id }, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  }, [setSearchParams]);

  // /chat?user=<id> from a profile's "Xabar yozish"
  useEffect(() => {
    if (startWith) openWith(startWith);
  }, [startWith, openWith]);

  // keep the list live
  useEffect(() => {
    const socket = getSocket();
    const onNew = ({ conversation, conversationId }) => {
      setConversations((current) => {
        const isOpen = sameId(conversationId, activeId);
        const next = { ...conversation, unreadCount: isOpen ? 0 : conversation.unreadCount };
        return [next, ...(current || []).filter((item) => !sameId(item._id, conversationId))].sort(byNewest);
      });
    };
    // someone came online / went offline: update their row (and the open thread header)
    const onPresence = ({ userId, online, lastSeen }) => {
      setConversations((current) => current?.map((item) => (
        sameId(item.user?._id, userId) ? { ...item, user: { ...item.user, online, lastSeen: lastSeen || item.user.lastSeen } } : item
      )));
    };
    socket.on('message:new', onNew);
    socket.on('presence', onPresence);
    return () => {
      socket.off('message:new', onNew);
      socket.off('presence', onPresence);
    };
  }, [activeId]);

  // opening a conversation clears its unread badge
  useEffect(() => {
    if (!activeId) return;
    setConversations((current) => current?.map((item) => (sameId(item._id, activeId) ? { ...item, unreadCount: 0 } : item)));
    const timer = window.setTimeout(refresh, 600);
    return () => window.clearTimeout(timer);
  }, [activeId, refresh]);

  const select = (id) => setSearchParams({ c: id });

  return (
    <section className="flex h-[calc(100dvh-8.5rem)] overflow-hidden border-base-300 md:m-4 md:h-[calc(100dvh-2rem)] md:rounded-3xl md:border">
      {/* list */}
      <aside className={`w-full shrink-0 flex-col border-base-300 md:flex md:w-80 md:border-r ${active ? 'hidden' : 'flex'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <h1 className="text-xl font-bold tracking-tight">Xabarlar</h1>
          <button type="button" onClick={() => setNewOpen(true)} aria-label="Yangi xabar" className="btn btn-circle btn-ghost btn-sm">
            <PiNotePencil size={22} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {error && <p role="alert" className="m-3 rounded-2xl bg-error/10 p-3 text-sm text-error">{error}</p>}
          {!conversations && !error && [0, 1, 2, 3].map((key) => (
            <div key={key} className="flex items-center gap-3 p-3">
              <div className="skeleton h-12 w-12 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2"><div className="skeleton h-4 w-24" /><div className="skeleton h-3 w-40" /></div>
            </div>
          ))}
          {conversations?.length === 0 && (
            <div className="grid justify-items-center gap-3 px-6 py-14 text-center">
              <p className="font-semibold">Hali suhbat yo‘q</p>
              <p className="text-sm text-base-content/60">Do‘stingizga birinchi bo‘lib yozing.</p>
              <button type="button" onClick={() => setNewOpen(true)} className="btn btn-primary btn-sm">Yangi xabar</button>
            </div>
          )}
          <ul>
            {conversations?.map((item) => {
              const mineLast = sameId(item.lastMessage?.sender, me._id);
              return (
                <li key={item._id}>
                  <button
                    type="button"
                    onClick={() => select(item._id)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${
                      sameId(item._id, activeId) ? 'bg-base-200' : 'hover:bg-base-200/70'
                    }`}
                  >
                    <PresenceAvatar user={item.user} size={52} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate ${item.unreadCount ? 'font-bold' : 'font-semibold'}`}>{item.user?.username}</span>
                        {item.lastMessage && <span className="shrink-0 text-xs text-base-content/50">{timeShort(item.lastMessage.createdAt)}</span>}
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm ${item.unreadCount ? 'font-semibold text-base-content' : 'text-base-content/60'}`}>
                          {item.lastMessage ? `${mineLast ? 'Siz: ' : ''}${item.lastMessage.text}` : 'Suhbatni boshlang'}
                        </span>
                        {item.unreadCount > 0 && (
                          <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-content">
                            {item.unreadCount}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* thread */}
      <div className={`min-w-0 flex-1 ${active ? 'block' : 'hidden md:block'}`}>
        {active ? (
          <ChatThread
            key={active._id}
            conversation={active}
            me={me}
            onBack={() => setSearchParams({})}
            onMessage={refresh}
            onRead={refresh}
          />
        ) : (
          <div className="grid h-full place-content-center justify-items-center gap-4 p-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-primary-content">
              <PiChatsCircle size={40} />
            </span>
            <h2 className="text-xl font-bold">Sizning xabarlaringiz</h2>
            <p className="max-w-xs text-sm text-base-content/60">Suhbatni tanlang yoki yangisini boshlang.</p>
            <button type="button" onClick={() => setNewOpen(true)} className="btn btn-primary btn-sm">Yangi xabar</button>
          </div>
        )}
      </div>

      <NewChat
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onPick={(user) => { setNewOpen(false); openWith(user._id); }}
      />
    </section>
  );
};

export default Chat;
