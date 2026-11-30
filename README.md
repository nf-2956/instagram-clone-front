# Vibly (nF-2956)

Rasm, istoriya, reels va chat ulashish ilovasi. React + Vite asosidagi o'quv loyihasi.

## Ishga tushirish

```bash
npm install
npm run dev
```

## Tekshiruv

```bash
npm run lint
npm run build
```

## Texnologiyalar

- React 18, Vite 6
- Tailwind CSS 3, DaisyUI 4 (`vibly` va `vibly-dark` theme'lari), shrift Outfit
- react-router-dom 6.3
- Redux Toolkit + redux-persist
- react-icons (faqat Phosphor: `react-icons/pi`), react-toastify
- socket.io-client (chat, real vaqt): `src/api/socket.js`

## Sahifalar

Home, Reels, Chat, Search, Notifications, Post, Profile.

## Dizayn qoidalari

- Asosiy rang lime: `bg-primary` + `text-primary-content` (tugma, faol ikonka). **Matn va ikonka uchun `text-accent`** (yorug' rejimda lime matn o'qilmaydi).
- Tugma va bir qatorli input to'liq yumaloq, karta va oyna `rounded-3xl`/`rounded-2xl`, textarea 16px.
- Avatar: `<UserAvatar user={...} size={40} />`, kuzatish: `<FollowButton userId={...} initial={...} />`.
- Qo'lda hex rang yozilmaydi, emoji ishlatilmaydi. Login/Register va route guard mavjud.
Login/register backend'ga ulangan (`nf-2956/intagram-clone-backend`, `http://localhost:8000`). Boshqa manzil uchun `.env` da `VITE_API_URL`.
API chaqiruvlari: `src/api/client.js`.

Vazifalar: `tasks.md`.
