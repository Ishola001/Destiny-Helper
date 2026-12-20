# Destiny Helper v61 — deletes, assigned CBT, leaderboards

## What was wrong
- Assigned CBT: the exam, student assignments and bell notices were saved in separate steps; the bell notice failures were hidden.
- Deletes: every delete needed a perfect live server read first, used browser pop-up confirm boxes (often blocked on phones), and showed only a generic error. Archiving a student also stored the whole history twice in one Firestore document (1 MB limit).
- Leaderboards: all leaderboards (and bulk-upload archives) shared ONE Firestore document, so saves failed once it grew past 1 MB. Viewing an old/deleted leaderboard as admin also replaced what students saw.
- Writes could wait forever on networks that block Firestore's normal connection.

## What changed
- Assigned CBT rewritten: exam + answer key + every student's assignment + every student's bell notice are saved in ONE atomic write. Students also get the bell notice directly from the exam data, so it cannot be lost.
- All delete / move to deleted / restore / delete permanently actions (students, assigned CBT, both leaderboard types, bulk uploads) use the app's own confirm window, run one at a time, and show the real error if something fails.
- Student archive is compact and atomic (tombstone created and live account removed together).
- Each leaderboard is its own document (lbArchive). Older leaderboards are migrated automatically. Viewing an old leaderboard no longer changes the student board.
- Firestore long-polling auto-detect enabled; writes never freeze the screen (slow writes are queued and finish when the network allows).
- sw.js cache version bumped to dh-v61 so phones load the new build.

## Tested
Real Chromium, admin + two students, mock Firebase: sign-up, login, assign CBT, student bell, take and submit, publish, every delete/restore/permanent-delete path, weekly leaderboard, student delete/restore/permanent delete, error reporting (42 checks passed). NOT tested against your live Firebase project.
