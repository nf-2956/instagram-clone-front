import { useEffect } from 'react';
import { PiX } from 'react-icons/pi';
import PostCard from './home/PostCard';

// Opens one post (from a profile grid) as a full PostCard in a modal
const PostModal = ({ post, onClose, onDelete }) => {
  useEffect(() => {
    if (!post) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Post"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 sm:p-6"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Yopish"
        className="fixed right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-base-100 text-base-content shadow-lg"
      >
        <PiX size={20} />
      </button>
      <div className="mx-auto min-h-full w-full max-w-[560px] bg-base-100 sm:min-h-0 sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
        <PostCard post={post} onDelete={(id) => { onDelete?.(id); onClose(); }} />
      </div>
    </div>
  );
};

export default PostModal;
