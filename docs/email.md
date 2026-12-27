# Email

The kit sends email for sign-in by link, password reset, the welcome message, receipts and cancellations, the contact form and the newsletter. All of it goes out through one file, [`src/lib/email-transport.ts`](../src/lib/email-transport.ts), and Resend is the default provider.

## With Resend (the default)

Set two variables, described in [Configuration](./configuration.md):

| Variable | Notes |
|---|---|
| `RESEND_API_KEY` | Turns email on. Without it the sign-in link and password reset hide themselves, and nothing is sent. |
| `EMAIL_FROM` | The sender, e.g. `"YourApp <hello@yourdomain.com>"`. The domain must be verified in Resend. |

Nothing else to do.

## The DNS records

Verifying the domain in Resend sets up SPF and DKIM, not a DMARC policy. Add a DMARC record at your DNS provider as well, a `TXT` record on `_dmarc.yourdomain.com` such as `v=DMARC1; p=quarantine; rua=mailto:you@yourdomain.com`: without one, some mailbox providers file transactional email as spam, and nothing tells receiving servers what to do with mail that fakes your domain.

## When an email does not arrive

**Look in the logs.** Resend can refuse a message the kit handed it: the sending domain is not verified yet, the plan's daily quota is spent, or the recipient is on Resend's suppression list. Every refusal is logged as `[email] <kind> rejected by Resend`, with Resend's reason and status, and never with the recipient's address. The contact form tells the visitor when their message did not go. The password reset, magic link, change of email and newsletter signup deliberately do not: they answer the same way whether or not an address is registered, so that nobody can use them to find out who has an account, and a visible error on failure would undo that. On an unverified domain every email is refused from the first one, which makes it the most likely cause on a new deployment.

*One case needs a person rather than a fix:* a contact who unsubscribes is removed from the Resend audience too, and if Resend refuses that removal the log line says so, because a broadcast sent from Resend would still reach them. Remove them by hand before the next one.

## Bring your own provider

Two functions are the whole contract between the kit and the provider. The rules to keep, with SMTP and Postmark as examples: [Your own email provider](./email-providers.md).

## Text messages (SMS)

The kit sends no text messages and has no sign-in by phone number. If your product needs one, Better Auth's [phone number plugin](https://www.better-auth.com/docs/plugins/phone-number) adds it: you register the plugin in `src/auth.ts`, run the migration it needs, and send the code yourself in its `sendOTP` callback, through Twilio or any SMS provider, following the same idea as `sendEmail()` in [Your own email provider](./email-providers.md).

Before you turn it on, two things the plugin cannot do for you:

- **Limit who can make you send a message.** Every SMS costs money, and bots request codes in bulk towards premium numbers (*SMS pumping*) so that you pay for them. Rate limit by number and by address (the kit's `checkRateLimit()` in `src/lib/rate-limit.ts` is a start), and allow only the countries you actually serve.
- **Keep it out of two-factor.** A phone number can be taken over with a swapped SIM. The kit already has two-factor with an authenticator app, which is stronger: use text messages to verify a number or to sign in, not as a second factor.
