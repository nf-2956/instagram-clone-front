// Image formats every browser can display. iPhone HEIC photos are not shown by Chrome,
// so they are rejected before upload (the backend rejects them too).
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',');
export const IMAGE_ERROR = 'JPG, PNG, WEBP yoki GIF rasm tanlang (iPhone HEIC brauzerda ochilmaydi)';
export const isImage = (file) => IMAGE_TYPES.includes(file?.type);
