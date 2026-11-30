import { useState } from 'react';
import { imageUrl } from '../api/client';

// Round avatar: photo if the user has one (and it loads), otherwise the first letter.
const UserAvatar = ({ user, size = 40, className = '' }) => {
  const [broken, setBroken] = useState('');
  const letter = (user?.username || '?')[0];
  const style = { width: size, height: size, fontSize: size * 0.4 };

  if (user?.avatar && broken !== user.avatar) {
    return (
      <img
        src={imageUrl(user.avatar)}
        alt=""
        onError={() => setBroken(user.avatar)}
        style={style}
        className={`shrink-0 rounded-full bg-base-300 object-cover ${className}`}
      />
    );
  }

  return (
    <span
      style={style}
      className={`grid shrink-0 place-items-center rounded-full bg-base-300 font-semibold uppercase text-base-content/70 ${className}`}
    >
      {letter}
    </span>
  );
};

export default UserAvatar;
