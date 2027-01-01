# ALHUB database starter (Firebase / Cloud Firestore)

This package prepares the database structure and security rules. It does **not**
create a Firebase project or connect your website automatically. You must create
the Firebase project in your own account and add its web configuration locally.

## 1. Create Firebase project

1. Open https://console.firebase.google.com/
2. Create a project named `alhub-study`.
3. Add a Web App to the project.
4. Enable **Authentication → Sign-in method → Email/Password**.
5. Create **Firestore Database** in production mode.
6. In Firestore Rules, publish the included `firestore.rules`.

Do not put service-account private keys in frontend code or upload them to GitHub.

## 2. Collections

| Collection | Purpose |
|---|---|
| `users/{uid}` | Student/admin profiles and role |
| `subjects/{subjectId}` | Four distinct learning sections |
| `subjects/{subjectId}/units/{unitId}` | Syllabus units |
| `.../lessons/{lessonId}` | Lessons, explanations and learning resources |
| `studyPlans/{planId}` | Shared two-year roadmap and milestones |
| `progress/{progressId}` | Per-student lesson completion |
| `helpTickets/{ticketId}` | Student help requests |
| `helpTickets/{ticketId}/replies/{replyId}` | Admin responses |
| `notifications/{notificationId}` | Personal notification panel |
| `articles/{articleId}` | Extra-knowledge articles for students and parents |

## 3. Admin account — important

A student must never be able to make themselves an admin by editing their profile.
The rules only permit self-registration with `role: "student"`.

After registering your own account once:
1. Find your account UID in Firebase Authentication.
2. In Firestore, create/update `users/{YOUR_UID}`.
3. Set `role` to `admin` and fill the other profile fields.
4. Do not expose admin credentials or share the admin account.

For a larger production deployment, move admin role assignment to Firebase Admin SDK custom claims in a trusted server environment.

## 4. Help and notification flow

1. Student creates a help ticket.
2. Admin dashboard listens for new tickets.
3. Admin writes a reply under that ticket's `replies` subcollection.
4. A trusted backend (recommended: Cloud Functions) creates a notification for the student.
5. Student sees the notification and opens the reply.

Firestore rules allow only admins to create replies and notifications. A frontend-only app should not pretend that an email/push notification has been sent. For actual push notifications, configure Firebase Cloud Messaging and a trusted backend.

## 5. Sinhala + English mixed content

Store clear Sinhala explanations as the main text. Store English technical terms separately where useful, e.g.:
- `titleSi`: විද්‍යුත් ධාරාව
- `titleEn`: Electric Current
- `keyTerms`: `[{ "si": "ප්‍රතිරෝධය", "en": "Resistance" }]`

Avoid mixing unrelated syllabus categories. Pure Mathematics and Applied Mathematics remain separate.

## 6. Extra knowledge articles

Use `articles` with audience tags such as `students` and `parents`.
Suggested first article:
- Sinhala title: ලිංගික අධ්‍යාපනය ඉගෙනගැනීම වැදගත් ඇයි?
- English title: Why Should We Learn Sexuality Education?
- Audience: students, parents
- Category: health-education

Keep this section age-appropriate, factual, respectful and non-explicit. Cover puberty, consent, personal boundaries, healthy relationships, reproductive health basics, prevention of abuse, online safety, and how parents can communicate calmly. Avoid shame, stigma, misinformation or graphic detail. Have qualified Sri Lankan health/education professionals review medical claims before publishing.

## 7. Creator credit

Footer text suggestion:
`Curious who made ALHUB? Built with curiosity by Sam · Instagram: @math_sam_2010`

This is a small creator credit, not a claim that the whole platform was independently completed by one person.

## 8. Important before launch

- Test rules using Firebase Emulator / Rules Playground.
- Add rate limiting and spam controls for help requests.
- Do not collect unnecessary sensitive student information.
- Set Firestore billing alerts and budget controls.
- Keep backups and use least-privilege admin access.
