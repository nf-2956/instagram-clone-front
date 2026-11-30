import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { PiMagnifyingGlass, PiX } from 'react-icons/pi';
import { api } from '../api/client';
import FollowButton from './FollowButton';
import UserAvatar from './UserAvatar';

const sameId = (a, b) => a && b && String(a) === String(b);

// Stats row (posts / followers / following). Followers and following open a list
// where every user has a follow button and opens their profile on click.
export default function FollowLists({ profile, onCountsChange }) {
  const me = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const dialog = useRef(null);
  const request = useRef(0);
  const [section, setSection] = useState('followers');
  const [users, setUsers] = useState(null);
  const [myFollowing, setMyFollowing] = useState(new Set());
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const term = query.trim().toLowerCase();
  const visible = (users ?? []).filter((user) => !term
    || user.username.toLowerCase().includes(term)
    || (user.fullName || '').toLowerCase().includes(term));

  async function open(name) {
    const id = ++request.current;
    setSection(name);
    setUsers(null);
    setQuery('');
    setError('');
    dialog.current.showModal();
    try {
      // my own "following" list tells which buttons say "Kuzatilmoqda"
      const [list, mine] = await Promise.all([
        api.get(`/user/${encodeURIComponent(profile.username)}/${name}`),
        api.get(`/user/${encodeURIComponent(me.username)}/following`),
      ]);
      if (id !== request.current) return;
      setMyFollowing(new Set(mine.users.map((user) => String(user._id))));
      setUsers(list.users);
    } catch (err) {
      if (id === request.current) setError(err.message);
    }
  }

  const openProfile = (username) => {
    dialog.current.close();
    navigate(sameId(username, me.username) ? '/profile' : `/profile/${username}`);
  };

  const stat = (value, label, name) => {
    const content = (
      <>
        <strong className="block text-xl font-bold tabular-nums leading-tight">{value ?? '-'}</strong>
        <span className="text-sm text-base-content/60">{label}</span>
      </>
    );
    if (!name) return <div className="text-left">{content}</div>;
    return (
      <button type="button" onClick={() => open(name)} className="rounded-xl text-left transition-opacity hover:opacity-70">
        {content}
      </button>
    );
  };

  return (
    <>
      <div className="flex gap-8">
        {stat(profile.postsCount, 'post')}
        {stat(profile.followersCount, 'kuzatuvchi', 'followers')}
        {stat(profile.followingCount, 'kuzatilmoqda', 'following')}
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="connections-title"
        className="modal modal-bottom sm:modal-middle"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
      >
        <div className="modal-box flex max-h-[80dvh] flex-col gap-3 rounded-t-3xl p-0 sm:max-w-md sm:rounded-3xl">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 id="connections-title" className="text-lg font-semibold">
              {section === 'followers' ? 'Kuzatuvchilar' : 'Kuzatilayotganlar'}
            </h2>
            <form method="dialog">
              <button type="submit" aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm"><PiX size={18} /></button>
            </form>
          </div>

          <label className="mx-5 flex h-10 items-center gap-2 rounded-full bg-base-200 px-4 focus-within:ring-2 focus-within:ring-accent/40">
            <PiMagnifyingGlass className="shrink-0 text-base-content/55" size={18} />
            <input
              type="search"
              placeholder="Qidirish"
              aria-label="Ro‘yxatdan qidirish"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>

          <div className="min-h-40 overflow-y-auto px-3 pb-4">
            {error && <p className="m-2 rounded-2xl bg-error/10 p-3 text-sm text-error" role="alert">{error}</p>}
            {!users && !error && (
              <div className="space-y-3 p-2" aria-label="Yuklanmoqda">
                {[0, 1, 2].map((key) => (
                  <div key={key} className="flex items-center gap-3">
                    <div className="skeleton h-11 w-11 rounded-full" />
                    <div className="skeleton h-4 flex-1" />
                  </div>
                ))}
              </div>
            )}
            {users && visible.length === 0 && (
              <p className="p-6 text-center text-sm text-base-content/60">
                {term ? 'Hech kim topilmadi' : 'Ro‘yxat hozircha bo‘sh'}
              </p>
            )}
            <ul>
              {visible.map((user) => (
                <li key={user._id} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-base-200">
                  <button type="button" onClick={() => openProfile(user.username)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <UserAvatar user={user} size={44} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{user.username}</span>
                      {user.fullName && <span className="block truncate text-sm text-base-content/60">{user.fullName}</span>}
                    </span>
                  </button>
                  {!sameId(user._id, me._id) && (
                    <FollowButton
                      key={`${user._id}-${myFollowing.has(String(user._id))}`}
                      userId={user._id}
                      initial={myFollowing.has(String(user._id))}
                      onChange={(result) => {
                        setMyFollowing((current) => {
                          const next = new Set(current);
                          if (result.isFollowing) next.add(String(user._id));
                          else next.delete(String(user._id));
                          return next;
                        });
                        onCountsChange?.();
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
