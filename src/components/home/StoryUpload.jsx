import { useEffect, useState } from 'react';
import { PiBookmarkSimple, PiCheckBold, PiPlusBold, PiX } from 'react-icons/pi';
import { toast } from 'react-toastify';
import { api } from '../../api/client';

const NEW = '__new__';

// Preview of the chosen story photo / video + optional "add to highlights"
const StoryUpload = ({ file, duration, onClose, onDone }) => {
  const isVideo = file.type.startsWith('video/');
  const [preview, setPreview] = useState('');
  const [highlights, setHighlights] = useState([]);
  const [target, setTarget] = useState('');
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    let ignore = false;
    api.get('/stories/highlights')
      .then((data) => { if (!ignore) setHighlights(data.highlights); })
      .catch(() => {});
    return () => { ignore = true; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const form = new FormData();
    if (isVideo) {
      form.append('video', file);
      if (duration) form.append('duration', String(Math.round(duration)));
    } else {
      form.append('image', file);
    }
    if (target === NEW) form.append('highlightName', newName.trim());
    else if (target) form.append('highlightId', target);

    setSaving(true);
    setProgress(true);
    try {
      const data = await api.post('/stories', form);
      toast.success(data.highlight ? `Istoriya qo‘shildi va "${data.highlight.name}"ga saqlandi` : 'Istoriya qo‘shildi');
      onDone();
    } catch (error) {
      toast.error(error.message);
      setProgress(false);
    } finally {
      setSaving(false);
    }
  };

  const chip = (value, label, icon) => (
    <button
      key={value || 'none'}
      type="button"
      onClick={() => setTarget(value)}
      disabled={saving}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
        target === value ? 'border-transparent bg-primary text-primary-content' : 'border-base-300 hover:bg-base-200'
      }`}
    >
      {target === value ? <PiCheckBold size={14} /> : icon}
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="story-upload-title">
      <form onSubmit={submit} className="flex max-h-[100dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-base-100 shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between px-5 pb-3 pt-4">
          <h2 id="story-upload-title" className="text-lg font-semibold">Yangi istoriya</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm">
            <PiX size={18} />
          </button>
        </div>

        <div className="mx-5 overflow-hidden rounded-2xl bg-black">
          {preview && (isVideo ? (
            <video src={preview} className="mx-auto max-h-[48dvh] w-full object-contain" autoPlay muted loop playsInline />
          ) : (
            <img src={preview} alt="Tanlangan istoriya" className="mx-auto max-h-[48dvh] w-full object-contain" />
          ))}
        </div>
        {isVideo && duration && (
          <p className="mx-5 mt-2 text-xs text-base-content/60">Video · {Math.round(duration)} soniya</p>
        )}

        <div className="px-5 pt-4">
          <p className="mb-2 text-sm font-medium">Highlight'ga saqlash</p>
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {chip('', 'Yo‘q', null)}
            {highlights.map((item) => chip(item._id, item.name, <PiBookmarkSimple size={14} />))}
            {chip(NEW, 'Yangi', <PiPlusBold size={14} />)}
          </div>
          {target === NEW && (
            <input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              maxLength={24}
              required
              disabled={saving}
              placeholder="Highlight nomi"
              aria-label="Yangi highlight nomi"
              className="input mt-3 h-11 w-full border-base-300 bg-base-200/60 focus:border-accent"
            />
          )}
        </div>

        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <button type="submit" disabled={saving || (target === NEW && !newName.trim())} className="btn btn-primary h-12 w-full text-base">
            {saving && <span className="loading loading-spinner loading-sm" />}
            {progress ? 'Yuklanmoqda…' : 'Istoriyaga qo‘yish'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StoryUpload;
