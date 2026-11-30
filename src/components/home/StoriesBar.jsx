import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { PiPlusBold } from 'react-icons/pi';
import UserAvatar from '../UserAvatar';
import { IMAGE_ACCEPT, isImage } from '../../utils/media';
import StoryUpload from './StoryUpload';
import StoryViewer from './StoryViewer';

const IMAGE_MAX = 5 * 1024 * 1024;
const VIDEO_MAX = 15 * 1024 * 1024;
const VIDEO_SECONDS = 30;
const sameId = (a, b) => a && b && String(a) === String(b);

// Reads a video's length in the browser before uploading
const videoDuration = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(video.duration); };
    video.onerror = () => { URL.revokeObjectURL(url); resolve(NaN); };
    video.src = url;
  });

// Ring around an avatar: lime = unseen stories, grey = all seen
const Ring = ({ seen, children }) => (
  <span className={`grid h-[70px] w-[70px] place-items-center rounded-full ${seen ? 'bg-base-300' : 'bg-primary'}`}>
    <span className="grid h-[64px] w-[64px] place-items-center rounded-full bg-base-100">{children}</span>
  </span>
);

const StoriesBar = ({ groups, currentUser, onChange }) => {
  const inputRef = useRef(null);
  const [viewing, setViewing] = useState(null);
  const [pending, setPending] = useState(null); // { file, duration }

  const own = groups.find((item) => sameId(item.user._id, currentUser?._id));
  const others = groups.filter((item) => item !== own);

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (isImage(file)) {
      if (file.size > IMAGE_MAX) return toast.error('Rasm 5 MB dan oshmasin');
      return setPending({ file });
    }
    if (file.type.startsWith('video/')) {
      if (file.size > VIDEO_MAX) return toast.error('Video 15 MB dan oshmasin');
      const duration = await videoDuration(file);
      if (!Number.isFinite(duration)) return toast.error('Bu videoni o‘qib bo‘lmadi (mp4, webm yoki mov tanlang)');
      if (duration > VIDEO_SECONDS + 0.5) return toast.error(`Video ${VIDEO_SECONDS} soniyadan oshmasin`);
      return setPending({ file, duration });
    }
    return toast.error('JPG/PNG rasm yoki MP4/WEBM/MOV video tanlang (HEIC ochilmaydi)');
  };

  const closeViewer = () => {
    setViewing(null);
    onChange();
  };

  return (
    <>
      <div
        className="flex gap-3 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:px-1"
        aria-label="Istoriyalar"
      >
        <input ref={inputRef} type="file" accept={`${IMAGE_ACCEPT},video/mp4,video/webm,video/quicktime`} className="hidden" onChange={pick} />

        {/* own story: open it if there is one, the "+" badge always adds a new one */}
        <div className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => (own ? setViewing(own.user._id) : inputRef.current?.click())}
              aria-label={own ? 'Istoriyangizni ko‘rish' : 'Istoriya qo‘shish'}
              className="block rounded-full transition-transform active:scale-95"
            >
              {own ? (
                <Ring seen={own.allViewed}><UserAvatar user={currentUser} size={58} /></Ring>
              ) : (
                <span className="grid h-[70px] w-[70px] place-items-center rounded-full border-2 border-dashed border-base-content/25">
                  <UserAvatar user={currentUser} size={58} />
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-label="Yangi istoriya qo‘shish"
              className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full border-2 border-base-100 bg-primary text-primary-content transition-transform active:scale-90"
            >
              <PiPlusBold size={12} />
            </button>
          </div>
          <span className="w-full truncate text-center text-xs font-medium text-base-content/70">Siz</span>
        </div>

        {others.map((item) => (
          <button
            key={item.user._id}
            type="button"
            onClick={() => setViewing(item.user._id)}
            aria-label={`${item.user.username} istoriyalari`}
            className="flex w-[72px] shrink-0 flex-col items-center gap-1.5 transition-transform active:scale-95"
          >
            <Ring seen={item.allViewed}><UserAvatar user={item.user} size={58} /></Ring>
            <span className={`w-full truncate text-center text-xs ${item.allViewed ? 'text-base-content/55' : 'font-medium'}`}>
              {item.user.username}
            </span>
          </button>
        ))}
      </div>

      {pending && (
        <StoryUpload
          file={pending.file}
          duration={pending.duration}
          onClose={() => setPending(null)}
          onDone={() => {
            setPending(null);
            onChange();
          }}
        />
      )}

      {viewing && (
        <StoryViewer groups={groups} startUserId={viewing} currentUser={currentUser} onClose={closeViewer} />
      )}
    </>
  );
};

export default StoriesBar;
