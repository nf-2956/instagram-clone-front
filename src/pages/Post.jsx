import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PiArrowLeft, PiImageSquare, PiUploadSimple, PiX } from 'react-icons/pi';
import { api } from '../api/client';
import UserAvatar from '../components/UserAvatar';
import { IMAGE_ACCEPT, IMAGE_ERROR, isImage } from '../utils/media';

const MAX_SIZE = 5 * 1024 * 1024;
const MAX_CAPTION = 2200;

const Post = () => {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const submittingRef = useRef(false);
  const [photo, setPhoto] = useState(null);
  const [imageReady, setImageReady] = useState(false);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const username = user?.username || 'siz';

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  const selectPhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setPhoto(null);
    setImageReady(false);
    if (!isImage(file)) {
      setError(IMAGE_ERROR);
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('Rasm hajmi 5 MB dan oshmasligi kerak.');
      return;
    }
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const removePhoto = () => {
    setPhoto(null);
    setImageReady(false);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError('');
    try {
      if (!isImage(photo?.file)) throw new Error('Avval rasm tanlang.');
      if (photo.file.size > MAX_SIZE) throw new Error('Rasm hajmi 5 MB dan oshmasligi kerak.');
      if (!imageReady) throw new Error('Rasm ochilishini kuting yoki boshqa rasm tanlang.');
      if (caption.length > MAX_CAPTION) throw new Error('Izoh 2200 belgidan oshmasligi kerak.');
      submittingRef.current = true;
      setLoading(true);
      const form = new FormData();
      form.append('image', photo.file);
      form.append('caption', caption.trim());
      await api.post('/posts', form);
      toast.success('Post muvaffaqiyatli joylandi!');
      navigate('/');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          disabled={loading}
          aria-label="Bosh sahifaga qaytish"
          className="btn btn-ghost btn-circle btn-sm shrink-0"
        >
          <PiArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Yangi post</h1>
          <p className="mt-1 text-sm text-base-content/60">Rasm tanlang va izoh yozing.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="overflow-hidden rounded-3xl border border-base-300 bg-base-100" aria-busy={loading}>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 border-b border-base-300 lg:border-b-0 lg:border-r">
            <input
              ref={inputRef}
              id="post-image"
              type="file"
              accept={IMAGE_ACCEPT}
              disabled={loading}
              onChange={selectPhoto}
              aria-label="Post uchun rasm tanlash"
              aria-describedby="post-image-help"
              className="sr-only"
            />
            {photo ? (
              <div className="relative flex aspect-square items-center justify-center bg-base-200">
                <img
                  src={photo.url}
                  alt="Tanlangan post rasmi"
                  className="h-full w-full object-contain"
                  onLoad={() => setImageReady(true)}
                  onError={() => {
                    setImageReady(false);
                    setError('Rasmni ochib bo‘lmadi. Boshqa rasm tanlang.');
                  }}
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  disabled={loading}
                  aria-label="Tanlangan rasmni olib tashlash"
                  className="btn btn-circle btn-sm absolute right-3 top-3 border-base-300 bg-base-100 text-base-content shadow-sm"
                >
                  <PiX size={18} />
                </button>
              </div>
            ) : (
              <div className="m-4 flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-base-300 bg-base-200/50 px-5 py-12 text-center transition-colors hover:border-accent sm:min-h-80" onClick={() => inputRef.current?.click()}>
                <span className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-content">
                  <PiImageSquare size={32} />
                </span>
                <h2 className="text-lg font-semibold">Rasmingizni tanlang</h2>
                <p className="mb-6 mt-2 max-w-52 text-sm leading-relaxed text-base-content/60">Ulashmoqchi bo‘lgan rasmingizni qurilmangizdan yuklang.</p>
                <button type="button" onClick={(event) => { event.stopPropagation(); inputRef.current?.click(); }} className="btn btn-primary btn-sm gap-2">
                  <PiUploadSimple size={16} /> Rasm tanlash
                </button>
              </div>
            )}
            <div className="flex min-h-14 items-center justify-between gap-3 border-t border-base-300 px-4 py-3">
              <p id="post-image-help" className="text-xs text-base-content/60">JPG, PNG, WEBP yoki GIF, 5 MB gacha</p>
              {photo && (
                <button type="button" disabled={loading} onClick={() => inputRef.current?.click()} className="btn btn-ghost btn-xs text-accent">Almashtirish</button>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <UserAvatar user={user} size={40} />
              <span className="truncate text-sm font-semibold">{username}</span>
            </div>
            <label htmlFor="post-caption" className="mb-2 text-sm font-medium">Izoh</label>
            <textarea
              id="post-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={MAX_CAPTION}
              disabled={loading}
              placeholder="Rasmingiz haqida yozing..."
              aria-describedby="post-caption-count"
              className="textarea min-h-40 w-full resize-none border-base-300 bg-base-200/60 px-4 py-3 text-base leading-relaxed focus:border-accent focus:outline-none lg:flex-1"
            />
            <p id="post-caption-count" aria-live="polite" className="mb-5 mt-2 text-right text-xs tabular-nums text-base-content/60">{caption.length} / {MAX_CAPTION}</p>
            <button type="submit" disabled={loading || !photo || !imageReady} className="btn btn-primary h-12 w-full gap-2 text-base">
              {loading && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
              {loading ? 'Joylanmoqda...' : 'Joylash'}
            </button>
          </div>
        </div>
        {error && <p role="alert" className="border-t border-base-300 bg-error/10 px-5 py-4 text-sm text-error">{error}</p>}
      </form>
    </section>
  );
};

export default Post;
