# OAuth providers

Both providers are optional. A button shows on the login page, and in Settings, only when both keys of its provider are set: configure the ones you want and restart the dev server.

## Google and GitHub

**Google** ([console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client ID)

- Authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (repeat with your production domain when you deploy)
- Copy the client ID and secret into `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`

**GitHub** ([github.com/settings/developers](https://github.com/settings/developers) → OAuth Apps → New OAuth App)

- Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
- Copy the values into `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`

## Adding another OAuth provider

1. Add the provider under `socialProviders` in `src/auth.ts`. Linking to an account that already has the same verified email is the default behaviour, so there is no flag to set: `account.accountLinking` is where you change it if you want the opposite.
2. Add its credentials to `.env.example` and your env files.
3. Add a button on `src/app/(auth)/login/page.tsx` (copy one of the existing OAuth forms).
4. Optionally list it in `PROVIDER_LABELS` in `src/app/(dashboard)/dashboard/settings/page.tsx` so it appears under Sign-in methods.

Which account a provider attaches itself to, and when it refuses to, is in [Account linking](./account-linking.md).
