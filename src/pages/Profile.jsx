import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PiChatCircle, PiUserCircleDashed } from 'react-icons/pi';
import FollowButton from '../components/FollowButton';
import ProfileHeader from '../components/ProfileHeader';
import ProfileMedia from '../components/ProfileMedia';
import StoryHighlights from '../components/StoryHighlights';
import { api } from '../api/client';
import { ProfileSkeleton } from './MyProfile';
import './account.css';

// Another user's profile: /profile/:username
export default function Profile() {
  const { username } = useParams();
  const me = useSelector((state) => state.auth.user);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const isMe = username?.toLowerCase() === me?.username?.toLowerCase();

  useEffect(() => {
    if (isMe) return undefined;
    let ignore = false;
    setData(null);
    setError('');
    const path = `/user/${encodeURIComponent(username)}`;
    Promise.all([api.get(path), api.get(`${path}/posts`)])
      .then(([header, feed]) => { if (!ignore) setData({ profile: header.user, posts: feed.posts }); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [username, isMe, reload]);

  // Own profile lives on /profile
  if (isMe) return <Navigate to="/profile" replace />;

  if (error) {
    return (
      <section className="account-page grid justify-items-center gap-3 pt-20 text-center">
        <PiUserCircleDashed size={56} className="text-base-content/40" />
        <h1 className="text-xl font-bold">Profil ochilmadi</h1>
        <p className="text-sm text-base-content/60">{error}</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setReload((value) => value + 1)}>Qayta urinish</button>
      </section>
    );
  }

  if (!data) return <section className="account-page"><ProfileSkeleton /></section>;

  const { profile, posts } = data;

  return (
    <section className="account-page" aria-label={`${profile.username} profili`}>
      <ProfileHeader
        profile={profile}
        note={profile.note?.text ? <span className="profile-note-bubble"><span>{profile.note.text}</span></span> : null}
        actions={
          <>
            <FollowButton
              key={`${profile._id}-${profile.isFollowing}`}
              userId={profile._id}
              initial={profile.isFollowing}
              onChange={(result) => setData((current) => ({ ...current, profile: { ...current.profile, ...result } }))}
            />
            <Link to={`/chat?user=${profile._id}`} className="btn btn-ghost btn-sm gap-2 border border-base-300">
              <PiChatCircle size={16} /> Xabar yozish
            </Link>
          </>
        }
      />
      <StoryHighlights username={profile.username} />
      <ProfileMedia posts={posts} username={profile.username} isMe={false} />
    </section>
  );
}
