import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PiArrowClockwise, PiPlusBold, PiUsersThree } from 'react-icons/pi';
import { api } from '../api/client';
import PostCard from '../components/home/PostCard';
import StoriesBar from '../components/home/StoriesBar';
import UserAvatar from '../components/UserAvatar';

const PAGE_SIZE = 10;
const SUGGESTIONS = 5;

const PostSkeleton = () => (
  <div className="space-y-3 border-b border-base-300 pb-4 sm:rounded-3xl sm:border sm:p-3">
    <div className="flex items-center gap-3 px-1">
      <div className="skeleton h-10 w-10 rounded-full" />
      <div className="space-y-2">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton h-3 w-20" />
      </div>
    </div>
    <div className="skeleton aspect-[4/5] w-full rounded-2xl" />
    <div className="skeleton h-4 w-40" />
  </div>
);

const Home = () => {
  const user = useSelector((state) => state.auth.user);
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [feedLoading, setFeedLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [storiesError, setStoriesError] = useState('');

  const loadFeed = useCallback(async (nextPage = 1) => {
    if (nextPage === 1) setFeedLoading(true);
    else setMoreLoading(true);
    setFeedError('');
    try {
      const data = await api.get(`/posts?page=${nextPage}&limit=${PAGE_SIZE}`);
      setPosts((current) => (nextPage === 1
        ? data.posts
        : [...current, ...data.posts.filter((post) => !current.some((item) => item._id === post._id))]));
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (error) {
      setFeedError(error.message);
    } finally {
      setFeedLoading(false);
      setMoreLoading(false);
    }
  }, []);

  const loadStories = useCallback(async () => {
    setStoriesError('');
    try {
      const data = await api.get('/stories');
      setGroups(data.groups);
    } catch (error) {
      setStoriesError(error.message);
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadStories();
    api.get('/user/users')
      .then((data) => setPeople(data.users.filter((item) => String(item._id) !== String(user?._id)).slice(0, SUGGESTIONS)))
      .catch(() => setPeople([]));
  }, [loadFeed, loadStories, user?._id]);

  return (
    <div data-page="home" className="mx-auto flex w-full max-w-[960px] justify-center gap-10 md:px-6 md:pt-4">
      <section className="w-full min-w-0 max-w-[560px]">
        <StoriesBar groups={groups} currentUser={user} onChange={loadStories} />
        {storiesError && (
          <div role="alert" className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-2xl bg-error/10 px-4 py-3 text-sm text-error sm:mx-0">
            <span>Istoriyalar yuklanmadi: {storiesError}</span>
            <button type="button" onClick={loadStories} className="btn btn-ghost btn-xs">Qayta</button>
          </div>
        )}

        {feedLoading ? (
          <div className="space-y-6" aria-label="Postlar yuklanmoqda">
            <PostSkeleton />
            <PostSkeleton />
          </div>
        ) : feedError && posts.length === 0 ? (
          <div role="alert" className="mx-4 rounded-3xl border border-base-300 p-8 text-center sm:mx-0">
            <p className="mb-4 text-sm">Postlar yuklanmadi: {feedError}</p>
            <button type="button" onClick={() => loadFeed()} className="btn btn-primary btn-sm gap-2">
              <PiArrowClockwise size={16} /> Qayta urinish
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="mx-4 rounded-3xl bg-base-200 px-6 py-14 text-center sm:mx-0">
            <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-content">
              <PiUsersThree size={30} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight">Lenta hozircha bo‘sh</h1>
            <p className="mx-auto mt-2 max-w-xs text-sm text-base-content/65">
              Odamlarni kuzating yoki birinchi postingizni joylang.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Link to="/search" className="btn btn-primary btn-sm">Odamlarni topish</Link>
              <Link to="/post" className="btn btn-ghost btn-sm border border-base-300">Post joylash</Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:gap-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onRepost={loadStories}
                onDelete={(id) => setPosts((current) => current.filter((item) => item._id !== id))}
              />
            ))}
          </div>
        )}

        {feedError && posts.length > 0 && (
          <p role="alert" className="px-4 py-3 text-center text-sm text-error">
            Yangi postlar yuklanmadi: {feedError}{' '}
            <button type="button" onClick={() => loadFeed(page + 1)} className="font-semibold underline">Qayta urinish</button>
          </p>
        )}
        {hasMore && !feedLoading && (
          <div className="px-4 py-8 text-center">
            <button type="button" onClick={() => loadFeed(page + 1)} disabled={moreLoading} className="btn btn-ghost btn-sm border border-base-300">
              {moreLoading && <span className="loading loading-spinner loading-xs" />} Yana yuklash
            </button>
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="py-10 text-center text-sm text-base-content/50">Hammasini ko‘rib chiqdingiz</p>
        )}
      </section>

      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-6 space-y-6 pt-4">
          <Link to="/profile" className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-base-200">
            <UserAvatar user={user} size={48} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{user?.username}</span>
              <span className="block truncate text-sm text-base-content/55">{user?.fullName || 'Profilingiz'}</span>
            </span>
          </Link>

          <Link
            to="/post"
            className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-content transition-transform active:scale-[0.98]"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-content text-primary">
              <PiPlusBold size={18} />
            </span>
            <span>
              <span className="block font-semibold">Yangi post</span>
              <span className="block text-sm opacity-75">Bugungi kayfiyatingizni ulashing</span>
            </span>
          </Link>

          {people.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between px-2">
                <h2 className="text-sm font-semibold text-base-content/70">Siz uchun tavsiya</h2>
                <Link to="/search" className="text-xs font-semibold text-accent hover:underline">Hammasi</Link>
              </div>
              <ul>
                {people.map((person) => (
                  <li key={person._id}>
                    <Link to={`/profile/${person.username}`} className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-base-200">
                      <UserAvatar user={person} size={38} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{person.username}</span>
                        <span className="block truncate text-xs text-base-content/55">{person.fullName || 'Vibly foydalanuvchisi'}</span>
                      </span>
                      <span className="text-xs font-semibold text-accent">Ko‘rish</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="px-2 text-xs text-base-content/40">Vibly · Mars IT nF-2956</p>
        </div>
      </aside>
    </div>
  );
};

export default Home;
