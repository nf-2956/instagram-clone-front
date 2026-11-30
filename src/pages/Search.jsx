import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PiMagnifyingGlass, PiUserCircleDashed, PiX } from 'react-icons/pi';
import { api } from '../api/client';
import FollowButton from '../components/FollowButton';
import UserAvatar from '../components/UserAvatar';

const Row = ({ user, onFollow }) => (
  <li>
    <div className="flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-base-200">
      <Link to={`/profile/${encodeURIComponent(user.username)}`} className="flex min-w-0 flex-1 items-center gap-3">
        <UserAvatar user={user} size={48} />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{user.username}</span>
          <span className="block truncate text-sm text-base-content/60">
            {[user.fullName, user.followersCount !== undefined && `${user.followersCount} kuzatuvchi`].filter(Boolean).join(' · ') || 'Vibly foydalanuvchisi'}
          </span>
        </span>
      </Link>
      {user.isFollowing !== undefined && (
        <FollowButton
          key={`${user._id}-${user.isFollowing}`}
          userId={user._id}
          initial={user.isFollowing}
          onChange={(result) => onFollow(user._id, result)}
        />
      )}
    </div>
  </li>
);

const Search = () => {
  const me = useSelector((state) => state.auth.user);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [everyone, setEveryone] = useState(null);
  const term = query.trim().replace(/^@/, '').trim();

  // empty search: show everyone as "people to discover"
  useEffect(() => {
    api.get('/user/users')
      .then((data) => setEveryone(data.users.filter((user) => String(user._id) !== String(me?._id))))
      .catch(() => setEveryone([]));
  }, [me?._id]);

  useEffect(() => {
    setResult(null);
    if (!term) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const { users } = await api.get(`/user/search?q=${encodeURIComponent(term)}`);
        if (active) setResult({ term, users });
      } catch (err) {
        if (active) setResult({ term, error: err.message });
      }
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term]);

  const updateFollow = (id, saved) => setResult((current) => current && {
    ...current,
    users: current.users.map((user) => (user._id === id ? { ...user, ...saved } : user)),
  });

  const loading = Boolean(term && result?.term !== term);

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">Qidiruv</h1>

      <label className="flex h-12 items-center gap-3 rounded-full border border-base-300 bg-base-200/60 px-5 transition-colors focus-within:border-accent focus-within:bg-base-100">
        <PiMagnifyingGlass size={20} className="shrink-0 text-base-content/55" aria-hidden="true" />
        <input
          type="search"
          autoFocus
          className="min-w-0 grow bg-transparent outline-none placeholder:text-base-content/45 [&::-webkit-search-cancel-button]:hidden"
          aria-label="Foydalanuvchini qidirish"
          placeholder="Ism yoki username"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Tozalash" className="btn btn-circle btn-ghost btn-xs">
            <PiX size={16} />
          </button>
        )}
      </label>

      <div className="mt-6">
        {loading && (
          <div role="status" className="space-y-2">
            <span className="sr-only">Qidirilmoqda…</span>
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3 p-2.5">
                <div className="skeleton h-12 w-12 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2"><div className="skeleton h-4 w-32" /><div className="skeleton h-3 w-48" /></div>
                <div className="skeleton h-8 w-24 rounded-full" />
              </div>
            ))}
          </div>
        )}

        {term && result?.term === term && (
          result.error ? (
            <p role="alert" className="rounded-2xl bg-error/10 p-4 text-sm text-error">Qidirib bo‘lmadi: {result.error}</p>
          ) : result.users.length === 0 ? (
            <div role="status" className="grid justify-items-center gap-2 py-14 text-center">
              <PiUserCircleDashed size={48} className="text-base-content/35" />
              <p className="font-semibold">“{term}” bo‘yicha hech kim topilmadi</p>
              <p className="text-sm text-base-content/60">Boshqa ism yoki username yozib ko‘ring.</p>
            </div>
          ) : (
            <ul className="space-y-1">
              {result.users.map((user) => <Row key={user._id} user={user} onFollow={updateFollow} />)}
            </ul>
          )
        )}

        {!term && (
          <>
            <h2 className="mb-2 px-2 text-sm font-semibold text-base-content/60">Vibly'dagi odamlar</h2>
            {everyone === null ? (
              <div className="space-y-2">{[0, 1, 2].map((row) => <div key={row} className="skeleton h-16 rounded-2xl" />)}</div>
            ) : everyone.length === 0 ? (
              <p className="px-2 text-sm text-base-content/60">Hozircha boshqa foydalanuvchilar yo‘q.</p>
            ) : (
              <ul className="space-y-1">
                {everyone.map((user) => <Row key={user._id} user={user} onFollow={() => {}} />)}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Search;
