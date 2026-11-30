import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { PiChatCircleDots, PiPaperPlaneRight, PiTrash, PiX } from 'react-icons/pi';
import { api, imageUrl } from '../../api/client';
import { timeAgo } from '../../utils/time';
import UserAvatar from '../UserAvatar';

const sameId = (a, b) => a && b && String(a) === String(b);

// Comments of one post in their own window: photo on the left (desktop),
// list + input on the right. Phone: bottom sheet.
// onCountChange(delta) keeps the counter on the card in sync.
const CommentsModal = ({ post, open, onClose, onCountChange }) => {
  const me = useSelector((state) => state.auth.user);
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const author = post.author;
  const isPostOwner = sameId(me?._id, author?._id);

  useEffect(() => {
    if (!open) return undefined;
    let ignore = false;
    setComments(null);
    setError('');
    api.get(`/posts/${post._id}/comments`)
      .then((data) => { if (!ignore) setComments(data.comments); })
      .catch((err) => { if (!ignore) setError(err.message); });

    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      ignore = true;
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, post._id, onClose]);

  // newest comment visible after sending
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [comments]);

  if (!open) return null;

  const send = async (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const data = await api.post(`/posts/${post._id}/comments`, { text: body });
      setComments((current) => [...(current || []), data.comment]);
      setText('');
      onCountChange?.(1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const remove = async (comment) => {
    if (!window.confirm('Izohni o‘chirmoqchimisiz?')) return;
    setDeleting(comment._id);
    try {
      await api.delete(`/posts/${post._id}/comments/${comment._id}`);
      setComments((current) => current.filter((item) => item._id !== comment._id));
      onCountChange?.(-1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Izohlar"
      onClick={onClose}
    >
      <div
        className="flex h-[85dvh] w-full max-w-5xl overflow-hidden rounded-t-3xl bg-base-100 shadow-2xl sm:h-[min(88dvh,720px)] sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* photo: desktop only */}
        <div className="hidden min-w-0 flex-1 place-items-center bg-black md:grid">
          <img src={imageUrl(post.image)} alt={post.caption || 'Post'} className="max-h-full max-w-full object-contain" />
        </div>

        <div className="flex w-full min-w-0 flex-col md:w-[400px] md:shrink-0 md:border-l md:border-base-300">
          <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-base-300 sm:hidden" />
          <header className="flex items-center gap-3 border-b border-base-300 px-4 py-3">
            <Link to={`/profile/${author?.username}`} onClick={onClose} className="shrink-0">
              <UserAvatar user={author} size={36} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link to={`/profile/${author?.username}`} onClick={onClose} className="block truncate font-semibold">
                {author?.username}
              </Link>
              <p className="text-xs text-base-content/55">Izohlar</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm">
              <PiX size={18} />
            </button>
          </header>

          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {post.caption && (
              <div className="mb-4 flex gap-2.5 border-b border-base-300 pb-4">
                <UserAvatar user={author} size={32} />
                <p className="min-w-0 break-words text-sm leading-relaxed">
                  <span className="mr-1.5 font-semibold">{author?.username}</span>
                  {post.caption}
                </p>
              </div>
            )}

            {error && <p role="alert" className="rounded-2xl bg-error/10 p-3 text-sm text-error">{error}</p>}

            {!comments && !error && (
              <div className="space-y-4" aria-label="Izohlar yuklanmoqda">
                {[0, 1, 2].map((key) => (
                  <div key={key} className="flex gap-2.5">
                    <div className="skeleton h-8 w-8 shrink-0 rounded-full" />
                    <div className="skeleton h-12 w-2/3 rounded-2xl" />
                  </div>
                ))}
              </div>
            )}

            {comments?.length === 0 && (
              <div className="grid justify-items-center gap-2 py-12 text-center">
                <PiChatCircleDots size={40} className="text-base-content/35" />
                <p className="font-semibold">Hali izoh yo‘q</p>
                <p className="text-sm text-base-content/60">Birinchi bo‘lib fikr bildiring.</p>
              </div>
            )}

            <ul className="space-y-3">
              {comments?.map((comment) => {
                const canDelete = isPostOwner || sameId(me?._id, comment.author?._id);
                return (
                  <li key={comment._id} className={`group flex items-start gap-2.5 ${deleting === comment._id ? 'opacity-50' : ''}`}>
                    <Link to={`/profile/${comment.author?.username || ''}`} onClick={onClose} className="shrink-0">
                      <UserAvatar user={comment.author} size={32} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="inline-block max-w-full rounded-2xl rounded-tl-md bg-base-200 px-3 py-2">
                        <Link to={`/profile/${comment.author?.username || ''}`} onClick={onClose} className="block text-xs font-semibold">
                          {comment.author?.username || 'Foydalanuvchi'}
                        </Link>
                        <p className="break-words text-sm leading-snug">{comment.text}</p>
                      </div>
                      <p className="mt-0.5 px-2 text-[11px] text-base-content/50">{timeAgo(comment.createdAt)}</p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => remove(comment)}
                        disabled={deleting !== null}
                        aria-label="Izohni o‘chirish"
                        className="btn btn-circle btn-ghost btn-xs mt-1 text-base-content/50 hover:text-error sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <PiTrash size={15} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-base-300 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <UserAvatar user={me} size={32} />
            <div className="flex h-11 flex-1 items-center rounded-full border border-base-300 bg-base-200/60 pl-4 pr-1 focus-within:border-accent">
              <input
                ref={inputRef}
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={1000}
                placeholder="Izoh yozing…"
                aria-label="Yangi izoh"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-base-content/45"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending}
                aria-label="Izohni yuborish"
                className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-content transition active:scale-90 disabled:opacity-30"
              >
                {sending ? <span className="loading loading-spinner loading-xs" /> : <PiPaperPlaneRight size={17} />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CommentsModal;
