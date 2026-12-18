# Destiny Helper — additional features update

## Files in this package

Upload these files together into the same published website folder:
- `index.html`
- `sw.js`
- `manifest.webmanifest`
- `questions-2015.js`
- `icon-192.png`
- `icon-512.png`

The `destiny-helper-push/` folder contains the Firebase Cloud Function and setup notes for background push notifications.

## New features in this build

1. Weekly CBT leaderboard with private student scores until the admin publishes the weekly snapshot. Ranking uses average accuracy, subjects completed (up to four), number of questions answered and subtopic coverage. The published report contains each student's subject results and answer explanations. Students are notified and can save the leaderboard as a PNG image.
2. Plus-menu attachments in private chat and Ask Questions posts. Images and common files can be attached. To avoid exceeding Firestore's document limit, the app limits each attachment to 350 KB and the total to 400 KB per message/post.
3. Stable shuffled answer-option order for the question bank, preserving the correct answer mapping. CBT attempts also shuffle options per test.
4. A per-subtopic practice progress card showing attempted, correct, incorrect and accuracy, alongside the explanations shown after each answer.
5. A basic four-function calculator available only during an active CBT.
6. PWA installation support. The app can be installed directly from a supported browser without the Play Store.

## Publish through GitHub Pages (no Play Store)

1. Create or open a GitHub repository for the site.
2. Upload the six files listed above to the repository's published root folder. Keep the exact filenames.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **Deploy from a branch**, select the `main` branch and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the HTTPS site. Open the published `https://<account>.github.io/<repository>/` address, not the GitHub repository page or a raw HTML URL.
6. Open the site once while online. On Android Chrome, use the in-page **Install App** button when it appears, or browser menu → **Install app / Add to Home screen**. On iPhone Safari, use **Share → Add to Home Screen**.

A service worker and HTTPS are required for PWA installation. GitHub Pages provides HTTPS. No Play Store listing is required.

## Important deployment and security checks

- The weekly results are hidden in the student-facing interface until publication. The current app architecture still uses client-side anonymous Firebase sessions and Firestore documents. Before treating unreleased scores as confidential against technically advanced users, enforce role-based Firestore rules or move CBT submission and publication to trusted server-side Firebase Functions. Hiding scores in the UI alone is not a security boundary.
- The weekly leaderboard is copied into each student's Firestore document with only that student's detailed report; the public ranking rows are shared.
- Background push still requires the VAPID key, deployed Firebase Cloud Function and restrictive Firestore rules described in `destiny-helper-push/SETUP.md`.
- Test admin and student accounts on separate devices after deployment. Confirm CBT sync, weekly publish, notification delivery, attachment upload/download, calculator operation and PWA installation.
