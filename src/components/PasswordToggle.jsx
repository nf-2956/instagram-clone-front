import { PiEye, PiEyeSlash } from 'react-icons/pi';

const PasswordToggle = ({ visible, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={visible ? 'Parolni yashirish' : "Parolni ko'rsatish"}
    className="btn btn-ghost btn-circle btn-sm -mr-2 text-base-content/60"
  >
    {visible ? <PiEyeSlash size={18} /> : <PiEye size={18} />}
  </button>
);

export default PasswordToggle;
