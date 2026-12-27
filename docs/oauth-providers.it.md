---
title: Provider OAuth
description: Configurare l'accesso con Google e GitHub, o aggiungere un altro provider.
group: Autenticazione
translated_from: oauth-providers.md
source_checksum: 7d624764888c
---

# Provider OAuth

Entrambi i provider sono facoltativi. Un pulsante compare nella pagina di accesso, e nelle impostazioni, solo quando entrambe le chiavi del suo provider sono impostate: configura quelli che vuoi e riavvia il server di sviluppo.

## Google e GitHub

**Google** ([console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client ID)

- URI di reindirizzamento autorizzato: `http://localhost:3000/api/auth/callback/google` (ripeti col tuo dominio di produzione quando pubblichi)
- Copia client ID e secret in `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`

**GitHub** ([github.com/settings/developers](https://github.com/settings/developers) → OAuth Apps → New OAuth App)

- URL di callback: `http://localhost:3000/api/auth/callback/github`
- Copia i valori in `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET`

## Aggiungere un altro provider OAuth

1. Aggiungi il provider sotto `socialProviders` in `src/auth.ts`. Il collegamento a un account che ha già lo stesso indirizzo verificato è il comportamento predefinito, quindi non c'è nessun flag da mettere: `account.accountLinking` è dove lo cambi se vuoi il contrario.
2. Aggiungi le sue credenziali a `.env.example` e ai tuoi file di ambiente.
3. Aggiungi un pulsante in `src/app/(auth)/login/page.tsx`, copiando uno dei moduli OAuth già presenti.
4. Se vuoi, elencalo in `PROVIDER_LABELS` dentro `src/app/(dashboard)/dashboard/settings/page.tsx`, così compare sotto Sign-in methods.

A quale account si aggancia un provider, e quando si rifiuta di farlo, è in [Collegare più account](./account-linking.md).
