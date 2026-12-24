# Backup and recovery
GitHub is the canonical project store. Commit and verify every meaningful change remotely. On another computer, sign into GitHub with authorized access, open or clone the private repository, read RULES.md and docs/HANDOFF.md, and follow setup instructions. Temporary local copies are disposable. Use Git history to recover earlier versions; avoid destructive force pushes. Never commit credentials. Git history is not an independent backup against account/repository loss; document any future approved remote backup and external service recovery procedures. No independent backup has been verified yet.

Day 21 restore exercise — fetched a fresh shallow clone of the GitHub day21 branch at d8bd4f5 into an empty temporary directory. Git fsck and all 24 Node tests passed. This checks recovery from GitHub. It does not recover browser saves, account credentials or an unavailable GitHub repository.

Day 22 — In My Profile use Sign in and privacy with a Supabase account. Check the backup version before manually replacing it. Restoring a save replaces the local wallet, squad, career and result history. Back up the current device first if it has newer progress. Local settings, login credentials and dates of birth are outside the snapshot. A private cloud save is separate from the GitHub source backup.

## Dec 23, 2026 · Day 30 review

See docs/RELEASE_REVIEW.md for private duel recovery. A checkout excludes live records. Test migrations using node tests/db22/check.mjs after running npm ci --ignore-scripts in tests/db22.

## Friends and coach calls

Restore 20261223000000_friend_phrases.sql after the friendship migrations on a fresh project. The connected project already includes it. See docs/RELEASE_REVIEW.md for disabling the chat endpoint.
