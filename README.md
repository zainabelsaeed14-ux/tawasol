# تواصُل — Auth (React web)

شاشات الدخول والتسجيل لتطبيق تواصُل: Splash، Onboarding، Welcome، اختيار نوع الحساب، إنشاء حساب، بيانات الطفل، تسجيل الدخول، نسيت كلمة المرور، كلمة مرور جديدة، حسابي.

React + Vite + React Router. RTL ومتجاوب: عمود واحد على الموبايل، ومن 900px بيظهر جنبه بانل البراند.

## التشغيل

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # اختبارات التحقق من الفورمز
npm run build    # نسخة الإنتاج في dist/
```

## ملاحظات

- مفيش backend لسه: الفورمز بتتحقق من البيانات وتنقل للشاشة اللي بعدها. أماكن ربط الـ API معلّمة بـ `shortcut:` في `src/screens`.
- الصور في `public/images/`.
- التطبيق SPA: عند الرفع على استضافة، خلّي كل المسارات ترجع `index.html` (Vercel و Netlify بيعملوها بإعداد بسيط).

## الهيكل

- `src/main.jsx` — المسارات
- `src/ui.jsx` — المكوّنات المشتركة (Shell, Header, Field, Photo, useForm)
- `src/validation.js` — قواعد التحقق + اختباراتها
- `src/screens/` — الشاشات
