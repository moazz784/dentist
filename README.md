# OrthoHow-Web — Auth (Register / Login / Forgot Password)

الموديول ده فيه شاشات تسجيل الدخول والتسجيل العادي واسترجاع كلمة المرور. الحسابات المهنية القديمة (الدكتور والاستشاري) تقدر تسجل دخولها برضه.
الكود متعمل كـ **Feature مستقل** جوه `src/features/auth` عشان ميكسرش أي حاجة في باقي المشروع.

> التصميم مطابق للـ Mockup: Login / Register / Forgot Password + داشبورد الدكتور والاستشاري (بيانات الداشبورد Sample مؤقتة).
>
> ملحوظة: المشروع ده مبني على React 18 + Vite + React Router v6 + Axios. لو `orthohow-web` بيستخدم Stack مختلف (Next.js / TypeScript / Redux) قولي وأعدّله.

## اللي جوه الملف

```
src/features/auth/        <- كل شغل الـ Auth (ملفات جديدة بس)
  api/                      endpoints + axios client + mock backend
  components/               TextField, Alert, AuthLayout, ProtectedRoute, GuestRoute ...
  context/AuthContext.jsx   الـ session (login / register / logout / restore)
  pages/                    Login, Register, ForgotPassword, ResetPassword
  utils/                    validators, errors, roles, strings (كل النصوص)
  styles/auth.css           كل الـ CSS بـ prefix  .oh-  (مفيش تعارض)
  __tests__/                Unit tests
src/routes/authRoutes.jsx   buildAuthRoutes()  <- بتضيف كل الـ routes
src/App.jsx, src/main.jsx   مجرد Demo — متنسخهمش فوق ملفاتكم
docs/BACKEND_REQUIREMENTS.md  اللي مطلوب من فريق الـ Backend
```

### Dental images & X-rays

The authenticated `/dental-images` page is linked from the dashboard navigation. It supports local
JPG, PNG, and WebP selection, validation, previews, and removal. The project currently has no
backend upload endpoint or multipart contract; upload requests remain disabled until those details
are supplied. See [docs/DENTAL_UPLOAD_BACKEND_REQUIREMENTS.md](./docs/DENTAL_UPLOAD_BACKEND_REQUIREMENTS.md).
The backend-provided per-file limit can be set with `VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB`.

### Medical case workspace

Doctor and consultant accounts can open `/new-case` to enter the patient name, case title, chief
complaint, relevant medical history, and case description in a four-step workflow. It reuses the
Day 4 upload component for separate facial-photo, intraoral-photo, panoramic X-ray, cephalometric
X-ray, and additional-record categories. Users can review the form and attachments before any
submission attempt.

Text fields are autosaved as browser-local drafts and can be searched and reopened at `/doctor/cases`.
The generated draft ID is local, not a server Case ID; selected files remain in memory and need to
be selected again after a refresh. Case submission, required-file rules, consultant requests,
payments, chat, treatment plans, and follow-ups are not connected to backend services. The related
dashboard views explain these limitations and do not simulate transactions or success. See
[docs/MEDICAL_CASE_BACKEND_REQUIREMENTS.md](./docs/MEDICAL_CASE_BACKEND_REQUIREMENTS.md) for the
contracts required to enable the complete workflow.

The public home page includes service, workflow, founder, FAQ, support, and educational-library
sections. Founder and support details are intentionally not invented. Arabic/English text and
right-to-left/left-to-right layout are supported, and the theme switcher stores the user's light or
dark preference locally.

Dashboard navigation links for appointments, patients, consultations, articles, and experts open
searchable sample views. Profile and settings pages are also available; profile editing and account
settings persistence require backend APIs that are not present in this frontend repository.

## دمج الشغل جوه repo `orthohow-web`

```bash
git checkout -b feature/auth-doctor-consultant

# 1) انسخ المجلدين دول (جداد، مش هيكتبوا فوق حاجة):
#    src/features/auth   و   src/routes/authRoutes.jsx
# 2) لو مش موجودين عندكم:
npm i axios react-router-dom
# 3) ضيف المتغيرات في .env  (شوف .env.example)
```

بعدين في الـ entry والـ router الحاليين:

```jsx
// main.jsx
import { AuthProvider } from "./features/auth/context/AuthContext";
<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>

// App.jsx — جوه <Routes>
import { buildAuthRoutes } from "./routes/authRoutes";
<Routes>
  {buildAuthRoutes({ userHome: <AccountApp />, doctorHome: <DoctorApp />, consultantHome: <ConsultantApp /> })}
  {/* باقي routes بتاعتكم */}
</Routes>
```

- بعد الدخول: **User → `/account`**، و **Doctor → `/doctor`**، و **Consultant → `/consultant`** (غيّر المسارات من `utils/roles.js` → `ROLE_HOME`).
- لو عندكم route fallback `*` خاص بيكم، شيل الـ `fallback` من `authRoutes.jsx`.
- مسارات الـ API كلها في `api/endpoints.js`.

## التشغيل والتجربة

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
npm test             # Unit tests
npm run build
```

### GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` builds and publishes `dist` for the
`https://moazz784.github.io/dentist/` project site. It also publishes `404.html` so
React Router routes continue to load when opened directly or refreshed.
For the first deployment, set **Settings → Pages → Build and deployment → Source**
to **GitHub Actions**.

The workflow defaults to `VITE_USE_MOCK=true`, which enables the existing demo
authentication without a deployed API. To use a real API, set the repository Actions
variables `VITE_USE_MOCK=false` and `VITE_API_BASE_URL` to the public API URL; that
backend must allow requests from the GitHub Pages origin. `VITE_PROXY_TARGET` is only
used by the local Vite development proxy. `VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB` is
optional and should only be set to a limit confirmed by the backend. Dental image upload
and medical-case submission still require backend endpoints that this frontend does not
contain. No `.env` file or secrets are needed for the mock deployment.

### تجربة من غير Backend (Mock)
حط `VITE_USE_MOCK=true` في `.env` وشغّل `npm run dev`. الإيميلات دي بتعمل كل حالة:

| الحالة | اعمل إيه | النتيجة المتوقعة |
|---|---|---|
| دخول دكتور | `doctor@orthohow.test` / `Passw0rd1` | يروح `/doctor` |
| دخول استشاري | `consultant@orthohow.test` / `Passw0rd1` | يروح `/consultant` |
| باسورد غلط | أي إيميل صح + باسورد غلط | "Email or password is incorrect." |
| حقول فاضية / إيميل غلط | Submit فاضي | رسالة تحت كل حقل + فوكس على أول خطأ |
| حساب في انتظار الموافقة | `pending@x.com` | رسالة الموافقة |
| حساب مقفول | `locked@x.com` | رسالة القفل |
| كتير محاولات | `ratelimit@x.com` | "Too many attempts…" |
| السيرفر وقع | `server@x.com` | رسالة خطأ السيرفر |
| مفيش إنترنت | `offline@x.com` | "Can't reach the server…" |
| نوع حساب مش مدعوم | `unknownrole@x.com` | رسالة Unsupported + مفيش دخول |
| تسجيل حساب عادي | بيانات صح | يدخل `/account` علطول |
| تسجيل دخول دكتور/استشاري قديم | `doctor@orthohow.test` أو `consultant@orthohow.test` / `Passw0rd1` | يروح لصفحة الحساب حسب الدور الراجع من الـAPI |
| إيميل متكرر | سجّل بـ `doctor@orthohow.test` | خطأ تحت حقل Email |
| Forgot password | أي إيميل صح | رسالة نجاح (وفي الـ Console لينك الـ reset) |
| Reset ناجح | `/reset-password?token=valid-token` | يرجع Login برسالة نجاح |
| Reset لينك منتهي | `/reset-password?token=expired` | رسالة "invalid or expired" + لينك لطلب جديد |
| Reset من غير token | `/reset-password` | رسالة لينك ناقص |
| حماية الصفحات | افتح `/doctor` وانت مش داخل | يحوّلك `/login` |
| Role غلط | دكتور يفتح `/consultant` | يرجعه `/doctor` |
| Refresh | Refresh وانت داخل | الـ session بترجع |

### تجربة مع الـ Backend الحقيقي
`VITE_USE_MOCK=false` + `VITE_PROXY_TARGET=<رابط الـ API>` وكرر الجدول فوق. الـ Endpoints والـ error format المتوقعين في `docs/BACKEND_REQUIREMENTS.md`.

## رفع الشغل وعمل Pull Request

```bash
git add src/features/auth src/routes/authRoutes.jsx .env.example
git commit -m "feat(auth): register, login and password recovery for doctor/consultant"
git push -u origin feature/auth-doctor-consultant
# افتح PR على GitHub باتجاه الـ branch الرئيسي، وانسخ الـ Checklist اللي تحت في وصف الـ PR
```

**PR Checklist**
- [ ] Register (حساب عادي) / Login / Forgot / Reset شغالين
- [ ] كل حالات الأخطاء اتجربت (الجدول فوق)
- [ ] التوجيه حسب الـ role
- [ ] `npm test` و `npm run build` ناجحين
- [ ] مفيش تعديل على ملفات موجودة غير `main.jsx` / `App.jsx` (إضافة Provider + Routes)
- [ ] تم إرسال `docs/BACKEND_REQUIREMENTS.md` لفريق الـ Backend

## ملاحظات
- النصوص كلها في `utils/strings.js` (إنجليزي حاليًا) — سهل تتحول عربي.
- الـ token متخزن في `localStorage`. الأفضل أمنيًا httpOnly cookie لو الـ Backend يدعمها.
- Forgot Password بيعرض نفس رسالة النجاح حتى لو الإيميل مش مسجل (عشان منكشفش مين مسجل).
- الخط بيتغير بسهولة: عرّف `--oh-font` على `.oh-auth`.
