# apps/web

الصفحة كلها هنا. ملف واحد كبير `index.html` بيحمّل الباقي بسكربتات عادية، مفيش bundler ولا خطوة بناء، عشان الـWorker يقدر يخدم الملفات زي ما هي.

## إيه اللي في الفولدر

```
index.html                الغلاف: الهيد والخطوط، صفحة الهبوط، شاشات الدخول والتسجيل،
                          اختيار الشاشة، تحميل بيانات كل شاشة، ومحرك الحفظ flushChanges
api/client.js             المكان الوحيد اللي بيعرف عنوان الـAPI والتوكن
components/helpers.js     أدوات مشتركة: esc، initials، روابط واتساب، حساب الأيام،
                          وحارس الأزرار العائمة
components/shell.js       هيكل التطبيق: السايدبار والتوب بار والقوائم، وخريطة الشاشات pages
features/<name>/screen.js شاشات ميزة واحدة
i18n/ar.js, i18n/en.js    مولّدين من packages/shared/i18n، ممنوع تتعدل
i18n/t.js                 tr() للنصوص و trDate() للتواريخ
styles/app.css            المتغيرات وكل القواعد المشتركة
fonts/                    IBM Plex Sans و IBM Plex Sans Arabic بصيغة woff2
sw.js, manifest.webmanifest, icon-*.png   التثبيت على الشاشة الرئيسية والإشعارات
```

الشاشات الحالية في `features`: `dashboard`، `clients`، `inbox`، `library`، `member`، `settings`، `tools`.

## إمتى تروح له

* شاشة جديدة أو تعديل شاشة موجودة: `features/<name>/screen.js`.
* عنصر بيتكرر في أكتر من شاشة (جدول، مودال، فلتر، بطاقة): `components/`.
* لون أو مسافة أو قاعدة عامة: `styles/app.css`.
* نص جديد ظاهر للمستخدم: `packages/shared/i18n` ثم `node scripts/build-i18n.mjs`، والتفاصيل في `docs/i18n.md`.
* عنوان الـAPI أو شكل الخطأ اللي بيوصل من السيرفر: `api/client.js`.

## إزاي الصفحة بتوصل للبيانات

الملفات بتشتغل في نفس النطاق العام، مفيش import ولا export. الشاشات بتقرا متغيرات عامة زي `USERS` و`MEMBER` و`SETTINGS` و`COUNTS`، و`index.html` هو اللي بيجيبها قبل رسم الشاشة من خلال `ADMIN_LOADERS` للوحة و`MEMBER_PAGE_RESOURCES` لتطبيق المشترك.

الحفظ مش بيدوي. الشاشة بتعدّل السجل اللي في الذاكرة وبترسم من جديد، و`flushChanges` في `index.html` بيقارن السجل بالنسخة القديمة اللي في `TRACK` وبيبعت الاختلاف بس: `POST` و`PATCH` و`DELETE` على `/api/r/<collection>` للمكتبة، و`/api/me/<nested>` أو `/api/clients/:id/<nested>` لسجلات العميل. القايمة اللي بتربط اسم الحقل في الصفحة باسم المسار هي `MEMBER_NESTED` في `index.html`، ومنها مثلا `weightLog` رايح لمسار `weight` جوه `tracking`.

شاشات قليلة بتبعت بنفسها لأن اللي بتعمله مش تعديل سجل: تسجيل الدخول، التسجيل الأسبوعي (`/api/me/checkins`)، حجز الجلسات (`/api/sessions/mine`)، رفع ملف، والإشعارات.

## ترتيب التحميل

ترتيب سكربتات `index.html` مهم لأن كله متغيرات عامة. لما تضيف ملف شاشة، ضيف وسم `<script>` بتاعه في `index.html` قبل الكود اللي بيستخدمه، وسجّله في خريطة `pages` في `components/shell.js` وفي `ADMIN_LOADERS` في `index.html`، ولو الشاشة للمشترك سجّلها في `MEMBER_SECTIONS` في `features/member/screen.js` وفي `MEMBER_PAGE_RESOURCES`.

## قواعد

* مفيش build. اللي في الفولدر هو اللي بيتنشر.
* الشاشة مبتعرفش اسم جدول ولا عمود، ومبتبنيش رابط لقاعدة بيانات. كل حاجة من الـAPI.
* `api/client.js` بيقرا `window.ZF_API_BASE` قبل عنوان الـlive، فأي نسخة محلية لازم تحقن العنوان قبل تحميله.
* ملفات `i18n/ar.js` و`i18n/en.js` مولّدة. أي تعديل فيها بيتمسح في أول تشغيل لـ`scripts/build-i18n.mjs`.
