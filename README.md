# XO רצף

איקס־עיגול נגד המחשב, סיבוב אחרי סיבוב עד ההפסד הראשון. בכל סיבוב המחשב משתפר, והשיא האישי נכנס ללוח מובילים משותף בזמן אמת.

**לשחק:** https://xo-streak.web.app

התכנון המלא: [PRD.md](PRD.md). הנחיות לעבודה עם סוכן: [CLAUDE.md](CLAUDE.md).

## טכנולוגיות
- HTML / CSS / JavaScript (ES modules), בלי framework ובלי שלב build.
- Firebase 11.0.2 מה-CDN של gstatic: Authentication (אנונימי), Cloud Firestore, Hosting.
- פרויקט Firebase: `xo-streak`.

## מבנה
| קובץ | תפקיד |
|---|---|
| `public/index.html` | שלושת המסכים: פתיחה, משחק, סיום |
| `public/style.css` | עיצוב, RTL, רספונסיבי |
| `public/game.js` | לוגיקה טהורה: ניצחון/תיקו, Minimax, רמת קושי, בדיקת כינוי |
| `public/app.js` | ממשק, Auth אנונימי, שמירת שיא, לוח מובילים (`onSnapshot`) |
| `public/firebase-config.js` | הגדרות הפרויקט |
| `firestore.rules` | כללי אבטחה |
| `tests/game.test.js` | בדיקות ללוגיקה (`node:test`) |
| `.github/workflows/firebase-hosting.yml` | בדיקות + פרסום ל-Hosting בכל push ל-`main` |

## הרצה מקומית
```bash
npx serve public
```
ואז לפתוח את הכתובת שמודפסת. האתר מתחבר לפרויקט Firebase האמיתי.

לעבודה מול האמולטורים (בלי לגעת בנתונים האמיתיים):
```bash
npx firebase-tools emulators:start --only auth,firestore
```
ולפתוח את האתר עם `?emulator` בסוף הכתובת (רק ב-`localhost`).

## בדיקות
```bash
npm test
```

## פרסום
- כל push ל-`main` מריץ את הבדיקות ומפרסם ל-Hosting.
- נדרש secret בריפו בשם `FIREBASE_SERVICE_ACCOUNT_XO_STREAK` עם JSON של service account (אפשר ליצור עם `npx firebase-tools init hosting:github`).
- ה-workflow מפרסם רק את ה-Hosting. כללי האבטחה מתפרסמים בנפרד:
```bash
npx firebase-tools deploy --only firestore:rules
```

## פרטיות
נשמרים רק כינוי וניקוד. בלי אימייל, בלי מיקום, בלי אנליטיקס.
