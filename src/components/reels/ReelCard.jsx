import { useCallback, useEffect, useRef, useState } from 'react';
import { PiCheckCircleFill, PiHeartFill, PiPlayFill, PiRepeatBold, PiSpeakerHigh, PiSpeakerSlash, PiTrash } from 'react-icons/pi';
import { useSelector } from 'react-redux';
import { api } from '../../api/client';
import ShareSheet from '../ShareSheet';
import { toast } from 'react-toastify';
import {
  addComment,
  deleteReel,
  getComments,
  toggleFollow,
  toggleLike,
  toggleRepost,
  toggleSave,
  videoUrl,
} from '../../api/reels';
import ReelActions from './ReelActions';
import ReelComments from './ReelComments';
import ReelInfo from './ReelInfo';

const BURST_DURATION = 950;
const REPOST_BADGE_DURATION = 1600;

// Optimistic toggle: change the UI first, then confirm with the server or roll back
const useToggle = (initialActive, initialCount) => {
  const [state, setState] = useState({ active: initialActive, count: initialCount });
  const run = async (request, flagKey, countKey) => {
    const previous = state;
    setState({ active: !previous.active, count: previous.count + (previous.active ? -1 : 1) });
    try {
      const result = await request();
      setState({ active: result[flagKey], count: result[countKey] });
      return result;
    } catch (error) {
      setState(previous);
      throw error;
    }
  };
  return [state, run];
};

const ReelCard = ({ reel, muted, onToggleMute, onFollowChange, onDeleted }) => {
  const me = useSelector((state) => state.auth.user);
  const isOwner = String(me?._id) === String(reel.author?._id);
  const [shareOpen, setShareOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [like, runLike] = useToggle(reel.isLiked, reel.likesCount);
  const [save, runSave] = useToggle(reel.isSaved, reel.savesCount);
  const [repost, runRepost] = useToggle(reel.isReposted, reel.repostsCount);
  const [followBusy, setFollowBusy] = useState(false);
  const [commentsCount, setCommentsCount] = useState(reel.commentsCount);
  const [commentList, setCommentList] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [burstId, setBurstId] = useState(0);
  const [repostFlash, setRepostFlash] = useState(false);
  const [paused, setPaused] = useState(false);
  const burstTimer = useRef(null);
  const repostTimer = useRef(null);
  const videoRef = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(burstTimer.current);
      window.clearTimeout(repostTimer.current);
    },
    [],
  );

  // Play only the reel that is on screen
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
          setPaused(false);
        } else {
          video.pause();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const handleLike = useCallback(async () => {
    if (!like.active) {
      setBurstId((current) => current + 1);
      window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurstId(0), BURST_DURATION);
    }
    try {
      await runLike(() => toggleLike(reel._id), 'isLiked', 'likesCount');
    } catch (e) {
      toast.error(e.message || 'Like saqlanmadi');
    }
  }, [like.active, reel._id, runLike]);

  const handleDoubleTap = () => {
    if (!like.active) handleLike();
  };

  const handleRepost = async () => {
    if (!repost.active) {
      setRepostFlash(true);
      window.clearTimeout(repostTimer.current);
      repostTimer.current = window.setTimeout(() => setRepostFlash(false), REPOST_BADGE_DURATION);
    }
    try {
      const result = await runRepost(() => toggleRepost(reel._id), 'isReposted', 'repostsCount');
      toast.success(result.message);
    } catch (e) {
      setRepostFlash(false);
      toast.error(e.message || 'Repost saqlanmadi');
    }
  };

  const handleSave = async () => {
    try {
      const result = await runSave(() => toggleSave(reel._id), 'isSaved', 'savesCount');
      toast.success(result.message);
    } catch (e) {
      toast.error(e.message || 'Saqlashda xatolik');
    }
  };

  const handleFollow = async () => {
    if (followBusy) return;
    setFollowBusy(true);
    try {
      const result = await toggleFollow(reel.author._id);
      onFollowChange?.(reel.author._id, result.isFollowing);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setFollowBusy(false);
    }
  };

  const toggleComments = async () => {
    const opening = !showComments;
    setShowComments(opening);
    if (!opening) return;
    setCommentsLoading(true);
    try {
      const result = await getComments(reel._id);
      setCommentList(result.comments);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCommentsLoading(false);
    }
  };

  const removeComment = async (comment) => {
    if (!window.confirm('Izohni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/reels/${reel._id}/comments/${comment._id}`);
      setCommentList((list) => list.filter((item) => item._id !== comment._id));
      setCommentsCount((count) => Math.max(0, count - 1));
    } catch (e) {
      toast.error(e.message);
    }
  };

  const removeReel = async () => {
    setMenuOpen(false);
    if (deleting || !window.confirm('Reelni butunlay o‘chirmoqchimisiz? Video, izohlar va like’lar ham o‘chadi.')) return;
    setDeleting(true);
    try {
      await deleteReel(reel._id);
      toast.success('Reel o‘chirildi');
      onDeleted?.(reel._id);
    } catch (e) {
      toast.error(e.message);
      setDeleting(false);
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text || submitting) return;

    setSubmitting(true);
    try {
      const result = await addComment(reel._id, text);
      setCommentList((list) => [result.comment, ...list]);
      setCommentsCount(result.commentsCount);
      setCommentText('');
    } catch (e) {
      toast.error(e.message || 'Izoh saqlanmadi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="relative h-full w-full max-w-[450px] shrink-0 overflow-hidden bg-black">
      <div className="absolute inset-0 touch-manipulation select-none" onDoubleClick={handleDoubleTap}>
        <video
          ref={videoRef}
          src={videoUrl(reel)}
          className="absolute inset-0 h-full w-full object-cover"
          loop
          playsInline
          muted={muted}
          preload="metadata"
          onClick={togglePlay}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/65 via-black/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        {paused && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-black/45 text-white backdrop-blur"><PiPlayFill size={28} /></span>
          </div>
        )}

        {burstId > 0 && (
          <div key={burstId} aria-hidden="true" className="reel-burst pointer-events-none absolute left-1/2 top-1/2 z-20">
            <PiHeartFill size={110} className="text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]" />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
        className="absolute right-3 top-16 z-20 rounded-full bg-black/45 p-2 text-white transition hover:bg-black/65"
      >
        {muted ? <PiSpeakerSlash size={18} /> : <PiSpeakerHigh size={18} />}
      </button>

      {(repostFlash || repost.active) && (
        <div
          className={`pointer-events-none absolute left-4 top-16 z-20 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold backdrop-blur-md transition-all duration-300 ${
            repostFlash
              ? 'border-transparent bg-primary text-primary-content opacity-100'
              : 'border-white/20 bg-black/45 text-white/90 opacity-100'
          }`}
        >
          <PiRepeatBold size={13} className={repostFlash ? 'repost-pop' : ''} />
          <span>{repostFlash ? 'Profilingizga qo‘shildi' : 'Repost qilingan'}</span>
          <PiCheckCircleFill size={13} />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end gap-3 px-4 pb-20 md:pb-6">
        <ReelInfo reel={reel} following={reel.isFollowingAuthor} followBusy={followBusy} onToggleFollow={handleFollow} />
        <ReelActions
          counts={{ likes: like.count, comments: commentsCount, reposts: repost.count, saves: save.count }}
          liked={like.active}
          saved={save.active}
          reposted={repost.active}
          onToggleLike={handleLike}
          onToggleSave={handleSave}
          onToggleRepost={handleRepost}
          onToggleComments={toggleComments}
          commentsOpen={showComments}
          onShare={() => setShareOpen(true)}
          onMore={isOwner ? () => setMenuOpen(true) : undefined}
        />
      </div>

      {menuOpen && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/50" onClick={() => setMenuOpen(false)}>
          <div className="w-full rounded-t-3xl bg-base-100 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-base-content" onClick={(event) => event.stopPropagation()}>
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-base-300" />
            <button type="button" onClick={removeReel} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left font-semibold text-error hover:bg-base-200">
              <PiTrash size={22} /> Reelni o‘chirish
            </button>
            <button type="button" onClick={() => setMenuOpen(false)} className="w-full rounded-2xl p-3 text-center font-medium hover:bg-base-200">
              Bekor qilish
            </button>
          </div>
        </div>
      )}

      {deleting && (
        <div className="absolute inset-0 z-50 grid place-items-center bg-black/60">
          <span className="loading loading-spinner loading-lg text-white" aria-label="O‘chirilmoqda" />
        </div>
      )}

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onStory={() => api.post(`/stories/repost-reel/${reel._id}`)}
        link={`${window.location.origin}/reels?id=${reel._id}`}
        preview={
          <>
            <video src={`${videoUrl(reel)}#t=0.5`} muted playsInline preload="metadata" className="h-16 w-12 rounded-xl bg-black object-cover" />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold">@{reel.author?.username}</span>
              <span className="block truncate text-base-content/60">{reel.caption || 'Reel'}</span>
            </span>
          </>
        }
      />

      <ReelComments
        open={showComments}
        comments={commentList}
        commentText={commentText}
        onCommentTextChange={setCommentText}
        onSubmit={handleCommentSubmit}
        submitting={submitting}
        onClose={() => setShowComments(false)}
        loading={commentsLoading}
        canDelete={(comment) => isOwner || String(comment.author?._id) === String(me?._id)}
        onDelete={removeComment}
      />
    </article>
  );
};

export default ReelCard;
