---
title: Self-hosting
description: Docker, un VPS o qualsiasi host Node al posto di Vercel.
group: In produzione
translated_from: self-hosting.md
source_checksum: 64f8c853822b
---

# Self-hosting

Il kit è una normale app Next.js, quindi Docker, un VPS o qualsiasi host Node vanno bene, e dalla 2.0 non serve nessuna variabile in più per farlo.

Il motivo è `NEXT_PUBLIC_APP_URL`, che imposti comunque: il kit la passa a Better Auth come URL di base, quindi l'origine non deve essere indovinata da un header `Host` in arrivo. Mettici l'indirizzo che le persone visitano davvero, senza barra finale, e callback OAuth e redirect finiscono dove ti aspetti ovunque giri l'app.

## Su un server Node.js

Su un server Node.js gira come descrive la [guida al self-hosting di Next.js](https://nextjs.org/docs/app/guides/self-hosting):

```bash
npm ci
npm run build
npm start          # next start, porta 3000 se non imposti PORT
```

Mettilo dietro un reverse proxy per l'HTTPS, applica le migrazioni come su Vercel (vedi [Migrazioni del database](./database-migrations.md)) e tieni vivo il processo con il gestore di servizi del tuo host.

## Il lavoro programmato

L'unica cosa che non viene da sola è il cron di `vercel.json`: lo esegue Vercel, nessun altro. Serve solo a ripristinare una demo pubblica (`/api/cron/reset-demo`, che non parte se `DEMO_MODE` non è `"true"`), quindi la maggior parte dei deploy può ignorarlo. Se una demo la tieni, chiama quel percorso con la stessa cadenza dal tuo scheduler, con `Authorization: Bearer <CRON_SECRET>`.

## Più di un indirizzo

Se servi lo stesso deploy su più origini, aggiungi le altre a `trustedOrigins` in `src/auth.ts`.

*Se aggiorni dalla 1.x: `AUTH_TRUST_HOST` non viene più letta e puoi toglierla dall'ambiente.*

## Dietro un proxy

I form pubblici sono limitati per IP, letto da `x-forwarded-for`. Imposta quell'header nel tuo proxy, o tutti i visitatori condividono un solo limite: [Limitazione delle richieste](./rate-limiting.md#dietro-un-proxy).
