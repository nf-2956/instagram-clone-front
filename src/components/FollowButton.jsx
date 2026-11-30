import { useState } from 'react';
import { toast } from 'react-toastify';
import { api } from '../api/client';

// Follow / unfollow toggle. Flips immediately, rolls back on error.
// onChange({ isFollowing, followersCount }) is called with the server answer.
const FollowButton = ({ userId, initial = false, size = 'btn-sm', className = '', onChange }) => {
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);

  const toggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    setBusy(true);
    setFollowing(!following);
    try {
      const data = await api.post(`/user/${userId}/follow`);
      setFollowing(data.isFollowing);
      onChange?.(data);
    } catch (error) {
      setFollowing(following);
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={following}
      className={`btn ${size} min-w-[104px] ${following ? 'btn-ghost border border-base-300' : 'btn-primary'} ${className}`}
    >
      {following ? 'Kuzatilmoqda' : 'Kuzatish'}
    </button>
  );
};

export default FollowButton;
