import FollowLists from './FollowLists';
import UserAvatar from './UserAvatar';

// Shared top part of /profile and /profile/:username.
// `note` - element above the avatar, `actions` - buttons row.
const ProfileHeader = ({ profile, note, actions, onAvatarClick, onCountsChange }) => {
  const avatar = <UserAvatar user={profile} size={112} className="ring-4 ring-base-100" />;

  return (
    <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10">
      <div className="flex items-center gap-5 sm:block">
        <div className="relative shrink-0 pt-10">
          {note && <div className="absolute left-1/2 top-0 z-10 w-28 -translate-x-1/2">{note}</div>}
          {onAvatarClick ? (
            <button type="button" onClick={onAvatarClick} aria-label="Profil rasmini kattalashtirish" className="block rounded-full">
              {avatar}
            </button>
          ) : avatar}
        </div>
        <div className="min-w-0 sm:hidden">
          <h1 className="truncate text-2xl font-bold tracking-tight">{profile.username}</h1>
          {profile.fullName && <p className="truncate text-base-content/65">{profile.fullName}</p>}
        </div>
      </div>

      <div className="min-w-0 flex-1 sm:pt-10">
        <div className="hidden sm:block">
          <h1 className="truncate text-3xl font-bold tracking-tight">{profile.username}</h1>
          {profile.fullName && <p className="mt-0.5 truncate text-base-content/65">{profile.fullName}</p>}
        </div>
        <div className="mt-0 sm:mt-5">
          <FollowLists key={`${profile.username}-${profile.followersCount}`} profile={profile} onCountsChange={onCountsChange} />
        </div>
        {profile.bio && <p className="mt-4 max-w-[60ch] whitespace-pre-wrap break-words leading-relaxed">{profile.bio}</p>}
        {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
};

export default ProfileHeader;
