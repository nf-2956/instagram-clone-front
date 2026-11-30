import { useEffect, useState } from 'react';
import { PiCheckBold, PiClockCountdown, PiLinkSimple, PiX } from 'react-icons/pi';
import { toast } from 'react-toastify';

// "Jo'natish" sheet for posts and reels.
// onStory: async () => void  - shares to own story (required)
// link: string               - optional, shows "Havolani nusxalash"
// preview: ReactNode         - small thumbnail of what is being shared
const ShareSheet = ({ open, onClose, onStory, link, preview, title = "Jo'natish" }) => {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    setDone(false);
    setCopied(false);
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const shareToStory = async () => {
    if (busy || done) return;
    setBusy(true);
    try {
      await onStory();
      setDone(true);
      toast.success('Istoriyangizga qo‘shildi');
      window.setTimeout(onClose, 700);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success('Havola nusxalandi');
    } catch {
      toast.error('Havolani nusxalab bo‘lmadi');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-t-3xl bg-base-100 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-base-content shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="share-title" className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm">
            <PiX size={18} />
          </button>
        </div>

        {preview && <div className="mb-4 flex items-center gap-3 rounded-2xl bg-base-200 p-2">{preview}</div>}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={shareToStory}
            disabled={busy}
            className="flex items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-base-200 active:scale-[0.99] disabled:opacity-60"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-content">
              {busy ? <span className="loading loading-spinner loading-sm" /> : done ? <PiCheckBold size={20} /> : <PiClockCountdown size={22} />}
            </span>
            <span>
              <span className="block font-semibold">Istoriyaga qo‘yish</span>
              <span className="block text-sm text-base-content/60">24 soat davomida ko‘rinadi</span>
            </span>
          </button>
          {link && (
            <button
              type="button"
              onClick={copyLink}
              className="flex items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-base-200 active:scale-[0.99]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-base-300">
                {copied ? <PiCheckBold size={20} /> : <PiLinkSimple size={22} />}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">Havolani nusxalash</span>
                <span className="block truncate text-sm text-base-content/60">{link}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareSheet;
