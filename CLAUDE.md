# CLAUDE.md – הנחיות קבועות לסוכן

## על הפרויקט
XO רצף – משחק איקס־עיגול נגד המחשב עם לוח מובילים משותף. התכנון המלא נמצא ב-`PRD.md`; כל שינוי בהתנהגות המשחק צריך להתאים לו (או לעדכן אותו).

## מבנה
- `public/index.html` – שלושת המסכים (פתיחה, משחק, סיום)
- `public/style.css` – עיצוב, RTL, רספונסיבי
- `public/game.js` – לוגיקה טהורה (ניצחון, Minimax, רמת קושי, בדיקת כינוי). בלי DOM ובלי Firebase.
- `public/app.js` – ממשק, Firebase Auth (אנונימי), Firestore (שמירה + לוח מובילים)
- `public/firebase-config.js` – הגדרות הפרויקט ב-Firebase
- `firestore.rules`, `firebase.json`, `.firebaserc` – הגדרות Firebase
- `.github/workflows/firebase-hosting.yml` – פרסום אוטומטי ל-Hosting ב-push ל-main

## כללים
- HTML/CSS/JS בלבד, ES modules, בלי frameworks ובלי שלב build. Firebase נטען מ-CDN של gstatic.
- כל הטקסט למשתמש בעברית, `dir="rtl"`. הלוח עצמו `direction: ltr`.
- מובייל קודם: אזורי לחיצה של 48px לפחות, לבדוק ברוחב 360px.
- פרטיות: לא לאסוף שום מידע מלבד כינוי. לא להוסיף אימייל, Google Sign-In, אנליטיקס או מיקום.
- להציג טקסט של משתמשים רק עם `textContent`, אף פעם לא `innerHTML`.
- כל שינוי במבנה הנתונים ב-Firestore מחייב עדכון של `firestore.rules` ושל `PRD.md` באותו commit.
- לא לפתוח את הכללים (`allow write: if true` וכדומה), גם לא זמנית.
- לא למחוק או לשנות את `firebase-config.js` בלי בקשה מפורשת.

## עבודה עם Git
- commit קטן לכל שינוי משמעותי, הודעה קצרה באנגלית בזמן הווה (למשל `Add leaderboard highlight for current player`).
- לפני commit: לוודא שאין שגיאות בקונסול ושהמשחק עובד מקצה לקצה.
