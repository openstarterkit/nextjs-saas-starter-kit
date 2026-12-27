---
title: Deployment
description: "In produzione su Vercel: variabili, primo deploy, e come diventare amministratore."
group: In produzione
group_description: Il deploy su Vercel o sul tuo server, le migrazioni fatte in sicurezza, e una demo pubblica.
translated_from: deployment.md
source_checksum: 6a779f5adb10
---

# Deployment

Il kit gira ovunque giri Next.js. Questa guida copre Vercel, la strada per cui il kit è tarato.

## Pubblicare su Vercel

Con un clic: usa il pulsante **Deploy with Vercel** nel README. Oppure da riga di comando:

```bash
npm i -g vercel
vercel          # primo deploy, collega il progetto
vercel --prod   # deploy in produzione
```

**Se ci vendi, serve un piano a pagamento.** Il piano gratuito Hobby di Vercel è solo per progetti personali e non commerciali. Quando l'app incassa pagamenti o ci gira un'attività, metti in conto [Vercel Pro](https://vercel.com/pricing), oppure pubblicala su un qualsiasi host Node.js (vedi [Self-hosting](./self-hosting.md)).

## Ambiente di produzione

Imposta le variabili di [.env.example](../.env.example) nel pannello Vercel (Project → Settings → Environment Variables). Il minimo per andare in produzione:

- `DATABASE_URL` (la stringa pooled, se il tuo provider ce l'ha: le migrazioni prendono quella diretta, vedi [Migrazioni del database](./database-migrations.md))
- `AUTH_SECRET` (generane uno nuovo per la produzione, non riusare quello di sviluppo)
- `NEXT_PUBLIC_APP_URL` impostata a `https://iltuodominio.com` (le email e i link di reset si costruiscono da lì)
- Le credenziali OAuth, con le **URL di callback di produzione** aggiunte nella console di ogni provider:
  - `https://iltuodominio.com/api/auth/callback/google`
  - `https://iltuodominio.com/api/auth/callback/github`
- `RESEND_API_KEY` e `EMAIL_FROM` se vuoi magic link, reset della password ed email transazionali

## Deploy fuori da Vercel

Docker, un VPS o qualsiasi host Node vanno bene: [Self-hosting](./self-hosting.md).

## Migrazioni del database

I build non eseguono le migrazioni. Applicale prima del primo deploy, e prima di ogni release che ne aggiunge una: [Migrazioni del database](./database-migrations.md).

## Webhook Stripe in produzione

La produzione ha bisogno di un endpoint suo, con il suo signing secret: [Webhook di Stripe](./stripe-webhooks.md#webhook-stripe-in-produzione).

## Diventare amministratore

Dopo il tuo primo accesso in produzione:

```bash
npm run db:studio
```

Trova il tuo utente nella tabella `User` e imposta `role` su `ADMIN`. La tua sessione rilegge il ruolo entro un minuto, quindi la scorciatoia al pannello di amministrazione compare nella sidebar della dashboard senza bisogno di uscire e rientrare. Da lì puoi promuovere altre persone dal pannello stesso, e per loro vale lo stesso minuto.

> Stai aggiornando da una versione precedente alla 1.6.4? Il ruolo veniva letto solo alla creazione della sessione, quindi questo passaggio sembrava non fare niente finché non uscivi e rientravi. Non c'è nulla da migrare: la correzione è nel codice.

## Facoltativo: un deploy dimostrativo pubblico

Una seconda istanza, sul suo database, che chiunque può provare senza un account: [Una demo pubblica](./public-demo.md).
