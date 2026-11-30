import { useEffect, useState } from 'react';
import {
  PiBookmarkSimple,
  PiChatCircleFill,
  PiFilmStrip,
  PiGridFour,
  PiHeartFill,
  PiPlayFill,
  PiRepeat,
} from 'react-icons/pi';
import { Link } from 'react-router-dom';
import { imageUrl } from '../api/client';
import { getUserReels, videoUrl } from '../api/reels';
import PostModal from './PostModal';

// reelType - which list GET /reels/user/:username?type=... returns
const sections = [
  { name: 'Postlar', empty: 'Hozircha postlar yo‘q', Icon: PiGridFour },
  { name: 'Reels', empty: 'Hozircha videolar yo‘q', Icon: PiFilmStrip, reelType: 'own' },
  { name: 'Saqlangan', empty: 'Saqlangan videolar yo‘q', Icon: PiBookmarkSimple, reelType: 'saved', onlyMe: true },
  { name: 'Repostlar', empty: 'Repost qilingan videolar yo‘q', Icon: PiRepeat, reelType: 'reposts' },
];

export default function ProfileMedia({ posts: initialPosts = [], username, isMe = true }) {
  const visibleSections = sections.filter((section) => isMe || !section.onlyMe);
  const [posts, setPosts] = useState(initialPosts);
  const [selected, setSelected] = useState(0);
  const [openPost, setOpenPost] = useState(null);
  const [reels, setReels] = useState({});
  const [error, setError] = useState('');
  const { empty, Icon, reelType } = visibleSections[selected];
  const list = reelType ? reels[reelType] : null;

  useEffect(() => setPosts(initialPosts), [initialPosts]);

  useEffect(() => {
    if (!reelType || !username || reels[reelType]) return undefined;
    let ignore = false;
    setError('');
    getUserReels(username, reelType)
      .then((data) => { if (!ignore) setReels((current) => ({ ...current, [reelType]: data.reels })); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [reelType, username, reels]);

  let content;
  if (!reelType && posts.length > 0) {
    content = (
      <ul className="grid grid-cols-3 gap-1 sm:gap-2" aria-label="Postlar">
        {posts.map((post) => (
          <li key={post._id}>
            <button
              type="button"
              onClick={() => setOpenPost(post)}
              className="group relative block aspect-square w-full overflow-hidden bg-base-200 sm:rounded-2xl"
              aria-label={`Postni ochish: ${post.caption || 'rasm'}`}
            >
              <img src={imageUrl(post.image)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <span className="absolute inset-0 flex items-center justify-center gap-4 bg-black/45 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                <span className="flex items-center gap-1.5"><PiHeartFill size={18} /> {post.likesCount ?? 0}</span>
                <span className="flex items-center gap-1.5"><PiChatCircleFill size={18} /> {post.commentsCount ?? 0}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  } else if (reelType && error) {
    content = <p className="rounded-2xl bg-error/10 p-4 text-sm text-error" role="alert">{error}</p>;
  } else if (reelType && !list) {
    content = (
      <div className="grid grid-cols-3 gap-1 sm:gap-2">
        {[0, 1, 2].map((key) => <div key={key} className="skeleton aspect-[9/16] sm:rounded-2xl" />)}
      </div>
    );
  } else if (list?.length > 0) {
    content = (
      <ul className="grid grid-cols-3 gap-1 sm:gap-2" aria-label="Reels">
        {list.map((reel) => (
          <li key={reel._id}>
            <Link
              to={`/reels?id=${reel._id}`}
              aria-label={`${reel.author.username} reeli`}
              className="group relative block aspect-[9/16] overflow-hidden bg-black sm:rounded-2xl"
            >
              <video src={`${videoUrl(reel)}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              <span className="absolute bottom-2 left-2 flex items-center gap-1 text-xs font-semibold text-white drop-shadow">
                <PiPlayFill aria-hidden="true" /> {reel.likesCount}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  } else {
    content = (
      <div className="grid justify-items-center gap-3 px-4 py-14 text-center" aria-live="polite">
        <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-base-content/80">
          <Icon size={26} aria-hidden="true" />
        </span>
        <p className="font-semibold">{empty}</p>
        {isMe && !reelType && <Link to="/post" className="btn btn-primary btn-sm">Birinchi postni joylash</Link>}
      </div>
    );
  }

  return (
    <section aria-label="Profil kontenti" className="mt-8">
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-full bg-base-200 p-1 [scrollbar-width:none]" role="tablist">
        {visibleSections.map(({ name, Icon: TabIcon }, index) => (
          <button
            type="button"
            key={name}
            role="tab"
            aria-selected={selected === index}
            onClick={() => setSelected(index)}
            className={`flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors ${
              selected === index ? 'bg-base-100 text-base-content shadow-sm' : 'text-base-content/60 hover:text-base-content'
            }`}
          >
            <TabIcon size={18} aria-hidden="true" />
            <span className="hidden sm:inline">{name}</span>
          </button>
        ))}
      </div>
      {content}
      <PostModal
        post={openPost}
        onClose={() => setOpenPost(null)}
        onDelete={(id) => setPosts((current) => current.filter((item) => item._id !== id))}
      />
    </section>
  );
}
