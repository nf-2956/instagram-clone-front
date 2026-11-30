import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  PiCaretLeftBold,
  PiCaretRightBold,
  PiEye,
  PiPause,
  PiPlay,
  PiSpeakerHigh,
  PiSpeakerSlash,
  PiTrash,
  PiX,
} from 'react-icons/pi';
import { api, imageUrl } from '../../api/client';
import { timeShort } from '../../utils/time';
import UserAvatar from '../UserAvatar';

const IMAGE_MS = 5000;
const sameId = (a, b) => a && b && String(a) === String(b);

// Full-screen story player. Images last 5 s, videos play to the end.
// Tap left / right third = previous / next, hold = pause.
const StoryViewer = ({ groups, startUserId, currentUser, onClose }) => {
  const [userId, setUserId] = useState(startUserId);
  const group = groups.find((item) => sameId(item.user._id, userId));
  const [index, setIndex] = useState(() => {
    const first = group?.stories.findIndex((entry) => !entry.viewed) ?? 0;
    return Math.max(0, first);
  });
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [duration, setDuration] = useState(IMAGE_MS);
  const [progressKey, setProgressKey] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const videoRef = useRef(null);
  const holdStart = useRef(0);

  const story = group?.stories[index];
  const isVideo = story?.mediaType === 'video' || Boolean(story?.video);
  const isOwn = group && sameId(group.user._id, currentUser?._id);

  const goNext = useCallback(() => {
    if (!group) return;
    if (index < group.stories.length - 1) {
      setIndex(index + 1);
    } else {
      const at = groups.findIndex((item) => sameId(item.user._id, userId));
      if (at < groups.length - 1) {
        setUserId(groups[at + 1].user._id);
        setIndex(Math.max(0, groups[at + 1].stories.findIndex((entry) => !entry.viewed)));
      } else {
        onClose();
        return;
      }
    }
    setProgressKey((key) => key + 1);
  }, [group, groups, index, userId, onClose]);

  const goPrevious = () => {
    if (index > 0) {
      setIndex(index - 1);
    } else {
      const at = groups.findIndex((item) => sameId(item.user._id, userId));
      if (at > 0) {
        setUserId(groups[at - 1].user._id);
        setIndex(groups[at - 1].stories.length - 1);
      }
    }
    setProgressKey((key) => key + 1);
  };

  // mark as viewed + image timer
  useEffect(() => {
    if (!story) return undefined;
    api.post(`/stories/${story._id}/view`).catch(() => {});
    setPaused(false);
    if (isVideo) return undefined;
    setDuration(IMAGE_MS);
    return undefined;
  }, [story, isVideo]);

  useEffect(() => {
    if (!story || isVideo || paused) return undefined;
    const timer = window.setTimeout(goNext, IMAGE_MS);
    return () => window.clearTimeout(timer);
  }, [story, isVideo, paused, goNext, progressKey]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) video.pause();
    else video.play().catch(() => {});
  }, [paused, story]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') goNext();
      if (event.key === 'ArrowLeft') goPrevious();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!story) return null;

  const remove = async () => {
    if (deleting || !window.confirm('Ushbu istoriyani o‘chirmoqchimisiz?')) return;
    setDeleting(true);
    try {
      await api.delete(`/stories/${story._id}`);
      toast.success('Istoriya o‘chirildi');
      onClose();
    } catch (error) {
      toast.error(error.message);
      setDeleting(false);
    }
  };

  // A short tap navigates; holding longer than 250 ms only pauses
  const tapProps = (action) => ({
    onPointerDown: () => { holdStart.current = Date.now(); setPaused(true); },
    onPointerUp: () => setPaused(false),
    onPointerLeave: () => setPaused(false),
    onClick: () => { if (Date.now() - holdStart.current < 250) action(); },
  });

  const sharedFrom = story.type === 'repost' ? story.post?.author : story.type === 'reel' ? story.reel?.author : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${group.user.username} istoriyasi`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black sm:bg-black/90 sm:p-4"
    >
      <style>{'@keyframes story-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }'}</style>

      <button
        type="button"
        onClick={goPrevious}
        aria-label="Oldingi istoriya"
        className="absolute left-[calc(50%-290px)] hidden h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 md:grid"
      >
        <PiCaretLeftBold size={20} />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Keyingi istoriya"
        className="absolute right-[calc(50%-290px)] hidden h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 md:grid"
      >
        <PiCaretRightBold size={20} />
      </button>

      <div className="relative flex h-full w-full max-w-[440px] flex-col overflow-hidden bg-zinc-900 text-white sm:aspect-[9/16] sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl">
        {isVideo ? (
          <video
            key={story._id}
            ref={videoRef}
            src={imageUrl(story.video)}
            className="absolute inset-0 h-full w-full object-contain"
            autoPlay
            playsInline
            muted={muted}
            onLoadedMetadata={(event) => {
              setDuration(Math.max(1000, event.currentTarget.duration * 1000));
              setProgressKey((key) => key + 1);
            }}
            onEnded={goNext}
          />
        ) : (
          <img
            key={story._id}
            src={imageUrl(story.image)}
            alt={`${group.user.username} istoriyasi`}
            className="absolute inset-0 h-full w-full object-contain"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

        {/* tap zones: left third back, rest forward; hold to pause */}
        <div className="absolute inset-x-0 bottom-24 top-20 flex">
          <button type="button" aria-label="Oldingi istoriya" className="w-1/3" {...tapProps(goPrevious)} />
          <button type="button" aria-label="Keyingi istoriya" className="flex-1" {...tapProps(goNext)} />
        </div>

        <div className="relative z-10 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <div className="mb-3 flex gap-1">
            {group.stories.map((item, at) => (
              <div key={item._id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                <span
                  key={at === index ? `${progressKey}-${item._id}` : undefined}
                  className="block h-full origin-left rounded-full bg-white"
                  style={
                    at < index
                      ? { transform: 'scaleX(1)' }
                      : at === index
                        ? {
                            animation: `story-progress ${duration}ms linear forwards`,
                            animationPlayState: paused ? 'paused' : 'running',
                          }
                        : { transform: 'scaleX(0)' }
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/profile/${group.user.username}`} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-2.5">
              <UserAvatar user={group.user} size={34} />
              <span className="truncate text-sm font-semibold">{group.user.username}</span>
              <span className="shrink-0 text-xs text-white/70">{timeShort(story.createdAt)}</span>
            </Link>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Davom ettirish' : 'Pauza'}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
            >
              {paused ? <PiPlay size={20} /> : <PiPause size={20} />}
            </button>
            {isVideo && (
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                aria-label={muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
              >
                {muted ? <PiSpeakerSlash size={20} /> : <PiSpeakerHigh size={20} />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
            >
              <PiX size={22} />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-auto flex items-end justify-between gap-3 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {sharedFrom ? (
            <Link
              to={`/profile/${sharedFrom.username}`}
              onClick={onClose}
              className="flex min-w-0 items-center gap-2 rounded-full bg-black/55 py-1.5 pl-1.5 pr-4 text-sm backdrop-blur"
            >
              <UserAvatar user={sharedFrom} size={26} />
              <span className="truncate">
                <span className="font-semibold">@{sharedFrom.username}</span>{' '}
                {story.type === 'reel' ? 'reelini ulashdi' : 'postini ulashdi'}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {isOwn && (
            <div className="flex shrink-0 items-center gap-1">
              <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-2 text-sm backdrop-blur">
                <PiEye size={18} /> {story.viewersCount || 0}
              </span>
              <button
                type="button"
                onClick={remove}
                disabled={deleting}
                aria-label="Istoriyani o‘chirish"
                className="grid h-10 w-10 place-items-center rounded-full bg-black/55 backdrop-blur hover:text-error"
              >
                {deleting ? <span className="loading loading-spinner loading-xs" /> : <PiTrash size={18} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryViewer;
