import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PiPencilSimple, PiSignOut, PiX } from 'react-icons/pi';
import EditProfileModal from '../components/EditProfileModal';
import ProfileHeader from '../components/ProfileHeader';
import ProfileMedia from '../components/ProfileMedia';
import ProfileNote from '../components/ProfileNote';
import StoryArchive from '../components/StoryArchive';
import StoryHighlights from '../components/StoryHighlights';
import { api, imageUrl } from '../api/client';
import { logout, updateUser } from '../store/authSlice';
import './account.css';

export const ProfileSkeleton = () => (
  <div className="flex items-center gap-6" aria-busy="true" aria-label="Profil yuklanmoqda">
    <div className="skeleton h-28 w-28 shrink-0 rounded-full" />
    <div className="flex-1 space-y-3">
      <div className="skeleton h-7 w-48" />
      <div className="skeleton h-5 w-64" />
      <div className="skeleton h-9 w-40 rounded-full" />
    </div>
  </div>
);

export default function MyProfile() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const photo = useRef(null);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let ignore = false;
    const path = `/user/${encodeURIComponent(user.username)}`;
    Promise.all([api.get(path), api.get(`${path}/posts`)]).then(([header, feed]) => {
      if (!ignore) {
        setData({ profile: header.user, posts: feed.posts });
        setLoadError('');
      }
    }).catch((error) => { if (!ignore) setLoadError(error.message); });
    return () => { ignore = true; };
  }, [user.username, reload]);

  const profile = { ...data?.profile, ...user };

  function saveNote(updatedUser) {
    dispatch(updateUser(updatedUser));
    setData((current) => current && { ...current, profile: { ...current.profile, note: updatedUser.note } });
  }

  const signOut = () => {
    dispatch(logout());
    toast.info('Sessiya tugatildi');
    navigate('/login', { replace: true });
  };

  return (
    <section className="account-page" aria-label="Mening profilim">
      {!data && !loadError ? (
        <ProfileSkeleton />
      ) : (
        <ProfileHeader
          profile={profile}
          note={<ProfileNote note={data ? data.profile.note : user.note} onSaved={saveNote} />}
          onAvatarClick={user.avatar ? () => photo.current.showModal() : undefined}
          onCountsChange={() => setReload((value) => value + 1)}
          actions={
            <>
              <button type="button" className="btn btn-primary btn-sm gap-2" onClick={() => setEditing(true)}>
                <PiPencilSimple size={16} /> Profilni tahrirlash
              </button>
              <StoryArchive />
              <button type="button" className="btn btn-ghost btn-sm gap-2 border border-base-300 md:hidden" onClick={signOut}>
                <PiSignOut size={16} /> Chiqish
              </button>
            </>
          }
        />
      )}

      {loadError && (
        <p className="mt-4 rounded-2xl bg-error/10 p-4 text-sm text-error" role="alert">
          {loadError}{' '}
          <button type="button" className="btn btn-ghost btn-xs" onClick={() => setReload((value) => value + 1)}>Qayta urinish</button>
        </p>
      )}

      {user.avatar && (
        <dialog ref={photo} className="modal" aria-label="Profil rasmi" onClick={(event) => { if (event.target === photo.current) photo.current.close(); }}>
          <div className="relative">
            <img src={imageUrl(user.avatar)} alt={`${user.username} profil rasmi`} className="max-h-[80dvh] max-w-[90vw] rounded-3xl object-contain" />
            <form method="dialog" className="absolute right-3 top-3">
              <button type="submit" aria-label="Yopish" className="btn btn-circle btn-sm"><PiX size={18} /></button>
            </form>
          </div>
        </dialog>
      )}

      <StoryHighlights />
      {data && <ProfileMedia posts={data.posts} username={user.username} />}

      <EditProfileModal
        user={user}
        open={editing}
        onClose={() => setEditing(false)}
        onSaved={() => setReload((value) => value + 1)}
      />
    </section>
  );
}
