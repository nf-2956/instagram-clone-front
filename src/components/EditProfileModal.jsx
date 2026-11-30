import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { PiCameraBold, PiX } from 'react-icons/pi';
import { api } from '../api/client';
import { updateUser } from '../store/authSlice';
import UserAvatar from './UserAvatar';
import { IMAGE_ACCEPT, IMAGE_ERROR, isImage } from '../utils/media';

const BIO_MAX = 150;
const NAME_MAX = 50;

// PATCH /user/me accepts fullName, bio, avatar. Username cannot be changed.
const EditProfileModal = ({ user, open, onClose, onSaved }) => {
  const dispatch = useDispatch();
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFullName(user.fullName || '');
    setBio(user.bio || '');
    setFile(null);
    setError('');
  }, [open, user]);

  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!open) return null;

  const pick = (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    if (!isImage(chosen)) return setError(IMAGE_ERROR);
    if (chosen.size > 5 * 1024 * 1024) return setError('Rasm 5 MB dan oshmasin');
    setError('');
    setFile(chosen);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const form = new FormData();
    form.append('fullName', fullName.trim());
    form.append('bio', bio.trim());
    if (file) form.append('avatar', file);
    setSaving(true);
    setError('');
    try {
      const data = await api.patch('/user/me', form);
      dispatch(updateUser(data.user));
      toast.success('Profil saqlandi');
      onSaved?.(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
      <form onSubmit={submit} className="w-full max-w-md rounded-t-3xl bg-base-100 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="edit-profile-title" className="text-lg font-semibold">Profilni tahrirlash</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Yopish" className="btn btn-circle btn-ghost btn-sm"><PiX size={18} /></button>
        </div>

        <div className="mb-5 flex items-center gap-4">
          {preview ? (
            <img src={preview} alt="" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <UserAvatar user={user} size={80} />
          )}
          <div>
            <p className="font-semibold">@{user.username}</p>
            <label className="btn btn-ghost btn-sm mt-1 gap-2 border border-base-300">
              <PiCameraBold size={16} /> Rasmni almashtirish
              <input type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={pick} disabled={saving} />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-fullname" className="px-1 text-sm font-medium">Ism</label>
          <input
            id="edit-fullname"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            maxLength={NAME_MAX}
            disabled={saving}
            placeholder="Ismingiz"
            className="input h-12 border-base-300 bg-base-200/60 focus:border-accent"
          />
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <label htmlFor="edit-bio" className="text-sm font-medium">Bio</label>
            <span className="text-xs tabular-nums text-base-content/55">{bio.length}/{BIO_MAX}</span>
          </div>
          <textarea
            id="edit-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={BIO_MAX}
            rows={3}
            disabled={saving}
            placeholder="O‘zingiz haqingizda bir necha so‘z"
            className="textarea resize-none rounded-2xl border-base-300 bg-base-200/60 text-base leading-relaxed focus:border-accent"
          />
        </div>

        {error && <p className="mt-4 rounded-2xl bg-error/10 px-4 py-3 text-sm text-error" role="alert">{error}</p>}

        <button type="submit" disabled={saving} className="btn btn-primary mt-5 h-12 w-full text-base">
          {saving && <span className="loading loading-spinner loading-sm" />}
          Saqlash
        </button>
      </form>
    </div>
  );
};

export default EditProfileModal;
