// "5 daqiqa oldin", "2 soat oldin", "3 kun oldin"
export const timeAgo = (value) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (!Number.isFinite(seconds)) return '';
  if (seconds < 60) return 'hozir';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} daqiqa oldin`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} soat oldin`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} kun oldin`;
  return new Date(value).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
};

// Short form for compact places: "5d", "2s", "3k"
export const timeShort = (value) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (!Number.isFinite(seconds)) return '';
  if (seconds < 60) return 'hozir';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} daq`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} soat`;
  return `${Math.floor(seconds / 86400)} kun`;
};

// Chat header status: "onlayn", "hozirgina onlayn edi", "5 daqiqa oldin onlayn edi", "oflayn"
export const presenceText = (user) => {
  if (user?.online) return 'onlayn';
  if (!user?.lastSeen) return 'oflayn';
  const ago = timeAgo(user.lastSeen);
  return ago === 'hozir' ? 'hozirgina onlayn edi' : `${ago} onlayn edi`;
};
