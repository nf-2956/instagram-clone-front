import { Link } from 'react-router-dom';
import { PiPaperPlaneRight, PiTrash, PiX } from 'react-icons/pi';
import { timeAgo } from '../../utils/time';
import UserAvatar from '../UserAvatar';

// Bottom sheet over the reel. canDelete(comment) decides who sees the bin.
const ReelComments = ({
  open,
  loading,
  comments,
  commentText,
  onCommentTextChange,
  onSubmit,
  submitting,
  onClose,
  canDelete,
  onDelete,
}) => {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-label="Izohlar">
      <button type="button" aria-label="Izohlarni yopish" onClick={onClose} className="flex-1 cursor-default bg-black/30" />
      <div className="flex max-h-[65%] flex-col rounded-t-3xl bg-base-100 text-base-content shadow-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-base-300" />
        <div className="flex items-center justify-between px-5 pb-2 pt-3">
          <h3 className="font-semibold">Izohlar {comments.length > 0 && <span className="text-base-content/50">{comments.length}</span>}</h3>
          <button type="button" aria-label="Izohlarni yopish" onClick={onClose} className="btn btn-circle btn-ghost btn-sm">
            <PiX size={18} />
          </button>
        </div>

        <div className="min-h-24 flex-1 overflow-y-auto px-4 pb-2 no-scrollbar">
          {loading ? (
            <div className="space-y-3 py-2">
              {[0, 1].map((key) => (
                <div key={key} className="flex gap-2.5"><div className="skeleton h-8 w-8 shrink-0 rounded-full" /><div className="skeleton h-10 flex-1 rounded-2xl" /></div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <p className="py-8 text-center text-sm text-base-content/55">Hozircha izoh yo‘q. Birinchi bo‘ling.</p>
          ) : (
            <ul className="flex flex-col gap-3 py-1">
              {comments.map((comment) => (
                <li key={comment._id} className="group flex items-start gap-2.5">
                  <Link to={`/profile/${comment.author?.username || ''}`} className="shrink-0">
                    <UserAvatar user={comment.author} size={32} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="inline-block max-w-full rounded-2xl rounded-tl-md bg-base-200 px-3 py-2">
                      <Link to={`/profile/${comment.author?.username || ''}`} className="block text-xs font-semibold">
                        {comment.author?.username}
                      </Link>
                      <p className="break-words text-sm leading-snug">{comment.text}</p>
                    </div>
                    <p className="mt-0.5 px-2 text-[11px] text-base-content/50">{timeAgo(comment.createdAt)}</p>
                  </div>
                  {canDelete?.(comment) && (
                    <button
                      type="button"
                      onClick={() => onDelete(comment)}
                      aria-label="Izohni o‘chirish"
                      className="btn btn-circle btn-ghost btn-xs mt-1 text-base-content/50 hover:text-error"
                    >
                      <PiTrash size={15} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-base-300 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
          <div className="flex h-11 flex-1 items-center rounded-full border border-base-300 bg-base-200/60 pl-4 pr-1 focus-within:border-accent">
            <input
              type="text"
              value={commentText}
              onChange={(event) => onCommentTextChange(event.target.value)}
              placeholder="Izoh yozing…"
              aria-label="Yangi izoh"
              maxLength={1000}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-base-content/45"
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              aria-label="Izohni yuborish"
              className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-content transition active:scale-90 disabled:opacity-30"
            >
              {submitting ? <span className="loading loading-spinner loading-xs" /> : <PiPaperPlaneRight size={17} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReelComments;
