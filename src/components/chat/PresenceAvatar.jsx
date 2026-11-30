import UserAvatar from '../UserAvatar';

// Avatar with a green dot in the corner while the user is online
const PresenceAvatar = ({ user, size = 40 }) => (
  <span className="relative inline-block shrink-0">
    <UserAvatar user={user} size={size} />
    {user?.online && (
      <span
        aria-label="onlayn"
        className="absolute bottom-0 right-0 rounded-full bg-success ring-2 ring-base-100"
        style={{ width: Math.max(10, size * 0.26), height: Math.max(10, size * 0.26) }}
      />
    )}
  </span>
);

export default PresenceAvatar;
