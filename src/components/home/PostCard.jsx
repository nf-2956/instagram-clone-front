import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  PiChatCircle,
  PiDotsThreeBold,
  PiHeart,
  PiHeartFill,
  PiImageBroken,
  PiPaperPlaneTilt,
  PiTrash,
} from 'react-icons/pi';
import { api, imageUrl } from '../../api/client';
import { timeAgo } from '../../utils/time';
import ShareSheet from '../ShareSheet';
import CommentsModal from './CommentsModal';
import UserAvatar from '../UserAvatar';

const sameId = (a, b) => a && b && String(a) === String(b);
const CAPTION_LIMIT = 150;

const PostCard = ({ post, onRepost, onDelete }) => {
  const currentUser = useSelector((state) => state.auth.user);
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [likeBusy, setLikeBusy] = useState(false);
  const [pop, setPop] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount);
  const [imageError, setImageError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const author = post.author;
  const authorLink = author?.username ? `/profile/${author.username}` : '/profile';
  const isOwner = sameId(currentUser?._id, author?._id);

  const toggleLike = async () => {
    if (likeBusy) return;
    setLikeBusy(true);
    // optimistic: flip immediately, roll back on error
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikesCount((count) => count + (wasLiked ? -1 : 1));
    if (!wasLiked) setPop(true);
    try {
      const data = await api.post(`/posts/${post._id}/like`);
      setLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } catch (error) {
      setLiked(wasLiked);
      setLikesCount((count) => count + (wasLiked ? 1 : -1));
      toast.error(error.message);
    } finally {
      setLikeBusy(false);
    }
  };

  const removePost = async () => {
    setMenuOpen(false);
    if (!window.confirm('Postni o‘chirmoqchimisiz?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
      toast.success('Post o‘chirildi');
    } catch (error) {
      toast.error(error.message);
      setDeleting(false);
    }
  };

  const closeComments = useCallback(() => setCommentsOpen(false), []);
  const countChange = useCallback((delta) => setCommentsCount((count) => Math.max(0, count + delta)), []);

  const shareToStory = async () => {
    await api.post(`/stories/repost/${post._id}`);
    onRepost?.();
  };

  const longCaption = post.caption && post.caption.length > CAPTION_LIMIT;

  return (
    <article className={`border-b border-base-300 bg-base-100 pb-4 sm:rounded-3xl sm:border ${deleting ? 'opacity-50' : ''}`}>
      <header className="flex items-center gap-3 px-4 py-3">
        <Link to={authorLink} className="shrink-0">
          <UserAvatar user={author} size={38} />
        </Link>
        <div className="min-w-0 flex-1 leading-tight">
          <Link to={authorLink} className="font-semibold hover:underline">
            {author?.username || 'Foydalanuvchi'}
          </Link>
          <p className="truncate text-xs text-base-content/55">
            {author?.fullName ? `${author.fullName} · ` : ''}
            {timeAgo(post.createdAt)}
          </p>
        </div>
        {isOwner && (
          <div className="relative">
            <button
              type="button"
              aria-label="Post sozlamalari"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="btn btn-circle btn-ghost btn-sm"
            >
              <PiDotsThreeBold size={20} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-2xl border border-base-300 bg-base-100 p-1 shadow-xl">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={removePost}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-error hover:bg-base-200 disabled:opacity-50"
                >
                  <PiTrash size={18} /> Postni o‘chirish
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <div className="relative bg-base-200 sm:mx-3 sm:overflow-hidden sm:rounded-2xl">
        {imageError ? (
          <div className="grid aspect-square place-items-center text-base-content/50">
            <span className="flex flex-col items-center gap-2 text-sm">
              <PiImageBroken size={32} />
              Rasmni yuklab bo‘lmadi
            </span>
          </div>
        ) : (
          <img
            src={imageUrl(post.image)}
            alt={post.caption || `${author?.username || 'Foydalanuvchi'} posti`}
            className="max-h-[600px] min-h-[260px] w-full object-contain"
            loading="lazy"
            onError={() => setImageError(true)}
            onDoubleClick={() => { if (!liked) toggleLike(); }}
          />
        )}
      </div>

      <div className="flex items-center gap-1 px-2 pt-2 sm:px-3">
        <button
          type="button"
          aria-label={liked ? 'Like bekor qilish' : 'Like bosish'}
          aria-pressed={liked}
          onClick={toggleLike}
          className="btn btn-ghost btn-sm h-10 gap-1.5 px-2.5"
        >
          {liked ? (
            <PiHeartFill size={24} className={`text-error ${pop ? 'like-pop' : ''}`} onAnimationEnd={() => setPop(false)} />
          ) : (
            <PiHeart size={24} />
          )}
          <span className="text-sm font-semibold tabular-nums">{likesCount}</span>
        </button>
        <button
          type="button"
          aria-label="Izohlar"
          onClick={() => setCommentsOpen(true)}
          className="btn btn-ghost btn-sm h-10 gap-1.5 px-2.5"
        >
          <PiChatCircle size={24} />
          <span className="text-sm font-semibold tabular-nums">{commentsCount}</span>
        </button>
        <button
          type="button"
          aria-label="Jo‘natish"
          onClick={() => setShareOpen(true)}
          className="btn btn-ghost btn-sm h-10 px-2.5"
        >
          <PiPaperPlaneTilt size={24} />
        </button>
      </div>

      {post.caption && (
        <p className="whitespace-pre-wrap break-words px-4 pt-1 text-[15px] leading-relaxed">
          <Link to={authorLink} className="mr-1.5 font-semibold">{author?.username}</Link>
          {expanded || !longCaption ? post.caption : `${post.caption.slice(0, CAPTION_LIMIT).trimEnd()}…`}
          {longCaption && (
            <button type="button" onClick={() => setExpanded(!expanded)} className="ml-1 text-base-content/55 hover:underline">
              {expanded ? 'kamroq' : 'yana'}
            </button>
          )}
        </p>
      )}

      <button
        type="button"
        onClick={() => setCommentsOpen(true)}
        className="px-4 pt-1.5 text-left text-sm text-base-content/60 hover:text-base-content"
      >
        {commentsCount > 0 ? `${commentsCount} ta izohni ko‘rish` : 'Izoh qoldirish…'}
      </button>

      <CommentsModal post={post} open={commentsOpen} onClose={closeComments} onCountChange={countChange} />

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onStory={shareToStory}
        preview={
          <>
            <img src={imageUrl(post.image)} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold">@{author?.username}</span>
              <span className="block truncate text-base-content/60">{post.caption || 'Post'}</span>
            </span>
          </>
        }
      />
    </article>
  );
};

export default PostCard;
