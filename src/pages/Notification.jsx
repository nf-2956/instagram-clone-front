import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  PiArrowClockwise,
  PiBellSimpleRinging,
  PiChatCircleFill,
  PiFilmStrip,
  PiHeartFill,
  PiRepeatBold,
  PiUserPlusFill,
} from 'react-icons/pi';
import { api, imageUrl } from '../api/client';
import PostModal from '../components/PostModal';
import UserAvatar from '../components/UserAvatar';
import { useUnread } from '../context/UnreadContext';
import { timeAgo } from '../utils/time';

// type -> [text for a post, text for a reel, icon, icon colour]
const actions = {
  follow: ['sizni kuzata boshladi', 'sizni kuzata boshladi', PiUserPlusFill, 'bg-info text-info-content'],
  like: ['postingizni yoqtirdi', 'reelingizni yoqtirdi', PiHeartFill, 'bg-error text-error-content'],
  comment: ['postingizga izoh qoldirdi', 'reelingizga izoh qoldirdi', PiChatCircleFill, 'bg-accent text-accent-content'],
  repost: ['postingizni istoriyasida ulashdi', 'reelingizni ulashdi', PiRepeatBold, 'bg-primary text-primary-content'],
};

const DAY = 86400000;
const groupOf = (date) => {
  const age = Date.now() - new Date(date).getTime();
  if (age < DAY) return 'Bugun';
  if (age < 7 * DAY) return 'Shu hafta';
  return 'Oldinroq';
};

export default function Notification() {
  const navigate = useNavigate();
  const { refresh } = useUnread();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [openPost, setOpenPost] = useState(null);
  const [opening, setOpening] = useState(null);

  // load, then mark everything read (unread ones stay highlighted on this visit)
  useEffect(() => {
    let ignore = false;
    async function load(markRead) {
      try {
        const { notifications } = await api.get('/notifications');
        if (ignore) return;
        setItems(notifications);
        setError('');
        if (markRead && notifications.some((item) => !item.read)) {
          await api.patch('/notifications/read-all');
          refresh();
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }
    load(true);
    const interval = window.setInterval(() => load(false), 20000);
    return () => { ignore = true; window.clearInterval(interval); };
  }, [retry, refresh]);

  const open = async (item) => {
    if (item.reel?._id) return navigate(`/reels?id=${item.reel._id}`);
    if (item.post?._id) {
      setOpening(item._id);
      try {
        const { post } = await api.get(`/posts/${item.post._id}`);
        setOpenPost(post);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setOpening(null);
      }
      return undefined;
    }
    if (item.sender?.username) navigate(`/profile/${item.sender.username}`);
    return undefined;
  };

  const grouped = (items ?? []).reduce((acc, item) => {
    const key = groupOf(item.createdAt);
    (acc[key] ||= []).push(item);
    return acc;
  }, {});

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10" aria-labelledby="notifications-title">
      <h1 id="notifications-title" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Bildirishnomalar</h1>

      {error && (
        <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">
          <span>{error}</span>
          <button className="btn btn-ghost btn-xs gap-1" type="button" onClick={() => setRetry((value) => value + 1)}>
            <PiArrowClockwise /> Qayta
          </button>
        </div>
      )}

      {!items && !error && (
        <div className="space-y-2" aria-label="Yuklanmoqda">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="flex items-center gap-3 p-3">
              <div className="skeleton h-12 w-12 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-3 w-20" /></div>
            </div>
          ))}
        </div>
      )}

      {items?.length === 0 && (
        <div className="grid justify-items-center gap-3 rounded-3xl bg-base-200 px-6 py-16 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-content">
            <PiBellSimpleRinging size={30} />
          </span>
          <p className="text-lg font-semibold">Hozircha jimjitlik</p>
          <p className="max-w-xs text-sm text-base-content/60">Kimdir sizni kuzatsa, like bossa yoki izoh yozsa, shu yerda ko‘rasiz.</p>
        </div>
      )}

      {['Bugun', 'Shu hafta', 'Oldinroq'].filter((key) => grouped[key]).map((key) => (
        <div key={key} className="mb-6">
          <h2 className="mb-1 px-3 text-sm font-semibold text-base-content/60">{key}</h2>
          <ul>
            {grouped[key].map((item) => {
              const [postText, reelText, Icon, iconClass] = actions[item.type] ?? ['yangilik', 'yangilik', PiBellSimpleRinging, 'bg-base-300'];
              const isReel = Boolean(item.reel);
              return (
                <li key={item._id}>
                  <button
                    type="button"
                    onClick={() => open(item)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-base-200 ${item.read ? '' : 'bg-primary/10'}`}
                  >
                    <span className="relative shrink-0">
                      <UserAvatar user={item.sender} size={48} />
                      <span className={`absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full ring-2 ring-base-100 ${iconClass}`}>
                        <Icon size={13} />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-[15px] leading-snug">
                        <span className="font-semibold">{item.sender?.username || 'Foydalanuvchi'}</span>{' '}
                        {isReel ? reelText : postText}
                        {item.type === 'comment' && item.text && (
                          <span className="text-base-content/70">: “{item.text}”</span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-base-content/55">{timeAgo(item.createdAt)}</span>
                    </span>
                    {opening === item._id ? (
                      <span className="loading loading-spinner loading-sm" />
                    ) : item.post?.image ? (
                      <img src={imageUrl(item.post.image)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    ) : isReel ? (
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-base-300"><PiFilmStrip size={22} /></span>
                    ) : null}
                    {!item.read && <span className="sr-only">(yangi)</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <PostModal post={openPost} onClose={() => setOpenPost(null)} />
    </section>
  );
}
