# Two-factor authentication

Any account with a password can turn on a second factor from Dashboard → Settings: a six digit code from an authenticator app (TOTP, RFC 6238). Self-hosted, so no vendor and no SMS bill. The name your users will read inside their app comes from `siteConfig.name`, which is why it is worth setting before anyone enables this.

**Turning it on is two steps on purpose.** The first stores an unverified secret and shows the QR code, the manual key and ten backup codes; only a correct code from the app switches it on. A setup abandoned halfway therefore leaves the account exactly as it was, which is the difference between a feature and a lock-out.

## What asks for the code, and what does not

| Way in | Second factor |
|---|---|
| Email + password | **Asked.** The password alone opens no session |
| Magic link | **Not sent at all** to accounts that have 2FA on |
| Google / GitHub | **Not asked**: the provider already does that better |
| Dev / demo sign-in | Not asked, and the demo account cannot enable 2FA |

Three of those rows are decisions rather than defaults, and each is worth a sentence.

**The magic link is withheld** because it opens a session directly: for an account with 2FA it would be a way around the very thing its owner turned on. Nobody is locked out by this, since enabling 2FA requires a password in the first place. The response is identical to the normal one (same redirect, no message), so it cannot be used to ask whether an address has an account or whether that account has 2FA; what replaces the explanation is a line on the sign-in page, addressed to everyone.

**Password reset is not the same hole**, and it is worth knowing why: after a reset you still sign in through email and password, which still asks for the code.

**Whoever signs in with Google or GitHub is not asked for a second factor**, because a second factor on the provider's side is the provider's job and it does it better. But the automatic half of account linking is refused for these accounts: see [Account linking](./account-linking.md).

**Dev and demo sign-ins** open a session without verifying anything, so a check there would be guarding a door with no lock. What keeps them safe is what always did: dev is refused outside development, demo only exists when `DEMO_MODE` is on. On top of that the demo account cannot turn 2FA on at all, because the nightly reset would strand the next visitor with a factor nobody holds.

## Backup codes

Ten of them, each good for exactly one sign-in and spent when used. They are shown **once**, at setup, and cannot be retrieved afterwards: regenerating replaces the whole set and the old ones stop working immediately.

They are generated upper case and without `0`, `O`, `1` or `I` (`src/lib/backup-codes.ts`), because they get written on paper and typed back in on the day the phone is gone; what a user types is forgiven for lower case, spaces and a missing dash, never for a wrong code. They are stored **encrypted** with `AUTH_SECRET`, like the TOTP secret itself, which is the one operational consequence worth knowing before rotating that variable: rotating it makes every stored secret and every backup code unreadable.

## If both the phone and the codes are gone

There is no self-service way back in, and the sign-in screen says so rather than letting somebody try combinations at midnight. An administrator clears the second factor for that user:

```sql
DELETE FROM "TwoFactor" WHERE "userId" = '...';
UPDATE "User" SET "twoFactorEnabled" = false WHERE id = '...';
```

Verify who is asking before you run it. That query is the whole recovery path, which is exactly why it should not be reachable from a form.
