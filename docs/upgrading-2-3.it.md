---
title: Aggiornare alla 2.3
description: Pagamenti più completi, il tuo provider email, un controllo prima di ogni migrazione.
group: Aggiornare
translated_from: upgrading-2-3.md
source_checksum: ba3eb5d924d8
---

# Aggiornare alla 2.3

Come prendere una versione, e cosa promette il suo numero, è in [Aggiornare](./upgrading.md). Prendi le versioni in ordine, dalla più vecchia.

## 2.3.7: Next.js 16.4.2 per gli avvisi di sicurezza del 14 ottobre

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. **Prendila subito** se la tua app ha una Server Action, come il kit: Next.js 16.4.1 ha corretto un blocco del server (denial of service) che colpisce ogni app con App Router che ne abbia una, e la 16.4.2 contiene quella correzione.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `package.json` e `package-lock.json` (dipendenze che hai cambiato tu): tieni le tue, prendi le versioni nuove, poi `npm install`.
- `src/components/navigation-overlay.tsx` (il loader delle pagine): cambia di poche righe.

## 2.3.6: il proxy legge la sessione solo dove serve

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/proxy.ts` (le liste dei percorsi): si calcolano prima, e `getSession` parte solo se una di loro corrisponde. Se hai aggiunto prefissi a `PROTECTED_ROUTES`, `ADMIN_ROUTES` o `AUTH_ROUTES` tienili, e tieni ogni tua area privata in `PROTECTED_ROUTES`. Il matcher in fondo ora salta anche `.mp4` e `.webm`.
- `src/components/landing/navbar.tsx`, `nav-links.tsx` e `mobile-menu.tsx` (i tuoi link): il punto di rottura è passato da `md` a `xl`. Tieni i tuoi link, prendi le classi nuove.
- `src/lib/email.ts` (la newsletter): `syncNewsletterContact` aggiorna prima di creare, ed è nuova `isNewsletterContactUnsubscribed`.
- `src/app/api/newsletter/route.ts`: un ramo in più.

**Se incassi con Stripe**, confronta nel pannello di Stripe la versione dell'API del tuo endpoint webhook con `apiVersion` in `src/lib/stripe.ts` (`2026-08-26.dahlia`): devono coincidere, vedi [Webhook di Stripe](./stripe-webhooks.md#la-versione-dellapi-dellendpoint). Poi manda un evento di prova con `stripe trigger checkout.session.completed`.

## 2.3.5: il tuo provider di email, e un solo caricamento per l'app

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. Resend resta il default.

Ogni email ora passa da `sendEmail()` in `src/lib/email-transport.ts`, e ogni controllo *le email sono attive?* da `emailEnabled()`. Per usare un altro provider riscrivi quelle due funzioni: [Il tuo provider email](./email-providers.md) ha gli esempi.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/lib/email.ts`: le tue modifiche stanno accanto a chiamate che ora sono `sendEmail({ kind, to, subject, html })`. Tieni i tuoi contenuti, prendi la chiamata nuova.
- `src/app/(dashboard)/layout.tsx` o `src/app/(admin)/layout.tsx` (la barra laterale): il menu account è passato dal fondo alla cima.
- I file `loading.tsx`: ora mostrano `RouteLoading` da `src/components/navigation-overlay.tsx`. Uno scheletro tuo può restare, ma il caricamento compare anche sui link verso la dashboard, quindi forse vorrai toglierlo.
- `src/components/blog/code-block.tsx`: mostra sempre la sua intestazione.
- `src/components/landing/hero.tsx` e `footer.tsx`: tieni i tuoi testi e prendi il markup nuovo.
- `src/app/globals.css`: sono cambiati la variante `dark`, il selettore `:root, .light` e una regola per il cursore a manina; i tuoi token restano come sono.

Il footer ha in più un'iscrizione di una riga, spenta finché non imposti `WAITLIST_ENABLED="true"` (quando la tua informativa vera è pubblicata) e solo con un provider email configurato. Finché non la accendi non compare niente. Per toglierla del tutto cancella la sua riga in `src/components/landing/footer.tsx`.

## 2.3.4: un aggiornamento di sicurezza per il magic link

Una PATCH: `git pull`, `npm install`. Niente da migrare.

**Aggiorna subito se `RESEND_API_KEY` è impostata e l'accesso con Google o GitHub ha le credenziali.** Better Auth 1.7.7 corregge [GHSA-965c-763c-88jm](https://github.com/better-auth/better-auth/security/advisories/GHSA-965c-763c-88jm), dove lo state di un accesso OAuth veniva accettato come token di un magic link. I magic link inviati prima dell'aggiornamento, e gli accessi OAuth in corso in quel momento, non si completano: chiedi un link nuovo o ricomincia.

I token del magic link ora sono salvati cifrati. Se la tua configurazione imposta `verification.storeIdentifier` a `"hashed"`, leggi l'avviso prima di contarci.

## 2.3.3: i comandi di Prisma leggono `.env.local`, come l'app

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

`npx prisma migrate deploy`, `npx prisma db seed` e `npx prisma studio` ora leggono prima `.env.local` e poi `.env`, lo stesso ordine che Next.js usava già. Finora leggevano solo `.env`, quindi chi seguiva la guida e metteva `DATABASE_URL` in `.env.local` si fermava su *«The datasource.url property is required in your Prisma config file»*.

**Leggi qui se tieni due database diversi nei due file.** I comandi di Prisma agivano su quello di `.env`; dalla 2.3.3 agiscono su quello di `.env.local`, cioè lo stesso che apre l'app. Una variabile impostata nella shell vince ancora su tutti e due i file, quindi `DATABASE_URL="...diretta..." npx prisma migrate deploy` di [Migrazioni del database](./database-migrations.md) non cambia.

Un seed che fallisce ora esce con un errore invece che con codice 0, così uno script che lo lancia si ferma invece di proseguire su un database vuoto.

## 2.3.2: le email rifiutate finiscono nei log, e il modulo contatti dice la verità

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

Un messaggio che Resend rifiuta (dominio mittente non verificato, quota esaurita, destinatario soppresso) ora compare nei log come `[email] <tipo> rejected by Resend`. Finora in produzione non lasciava traccia. Il modulo contatti avvisa il visitatore; i flussi di accesso e di iscrizione rispondono come prima, così non rivelano niente su chi ha un account.

Se hai aggiunto codice tuo che spedisce email accanto a `src/lib/email.ts`, fai passare la chiamata a Resend da `deliver()` di `src/lib/email-delivery.ts` allo stesso modo, altrimenti resta muta come prima. Le funzioni di invio del kit ora restituiscono `true` o `false` invece della risposta di Resend.

## 2.3.1: check:deploy arriva in fondo anche su un database precedente alla 2.0

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

Prendila prima della migrazione 2.0, se sei ancora sulla 1.x. Su un database la cui tabella account è ancora quella di Auth.js, `npm run check:deploy` si fermava con `column "providerId" does not exist` e codice di uscita 2, una riga prima dei conteggi. Ora dice quale forma ha trovato e stampa i conteggi di utenti, account e sessioni, che sono i numeri da confrontare dopo che la migrazione 2.0 ha spostato le password dentro la tabella account.

## 2.3.0: pagamenti più completi, e un controllo prima di ogni migrazione

Una MINOR. È anche la release che aggiunge `npm run check:deploy`, quindi da qui in poi l'ordine è merge, install, controllo, migrazione:

```bash
git fetch upstream --tags
git merge v2.3.0
npm install
npm run check:deploy
npx prisma migrate deploy
npm run check:deploy
```

Il primo `check:deploy` nomina la migrazione che questa release aggiunge, `20260915104106_trials`, e qualunque migrazione più vecchia che al tuo database manca ancora. Il secondo deve dire *Ready*. Per controllare la produzione, imposta la sua stringa di connessione nella shell per quel solo comando: vince sui file env, e la prima riga dell'output dice quale database sta guardando. Usa la connessione diretta, non quella pooled.

La migrazione aggiunge `Plan.trialDays` e `Subscription.trialEndsAt`, entrambe nullabili, quindi gira su un database popolato senza chiederti niente. I piani esistenti non offrono prove finché non imposti la colonna, e gli abbonamenti esistenti non hanno una fine prova. Non c'è nessuna nuova variabile d'ambiente obbligatoria.

### Cosa cambia senza che tu faccia niente

- L'email di conferma dell'abbonamento, quando un abbonamento parte con una prova, dice quando arriva il primo addebito invece di annunciare un abbonamento attivo
- La tabella delle fatture mostra i totali nella valuta di ogni fattura, un link al PDF, e gli stati come etichette
- Due colori del tema chiaro sono più scuri, il rosso distruttivo e il testo attenuato, e il badge di successo è di una tonalità più profonda: tutti e tre superano il contrasto AA anche sulle superfici tinte. Se hai impostato valori tuoi per `--destructive` o `--muted-foreground` in `src/app/globals.css`, controllali sulle superfici tinte oltre che sul bianco
- `scripts/verify-auth-migration.mjs` non c'è più: `npm run check:deploy` fa i suoi controlli insieme agli altri
- La versione dell'API di Stripe è `2026-08-26.dahlia`. Se avevi fissato la precedente di proposito, la riga è in `src/lib/stripe.ts`

### Cosa puoi accendere

- **Prove gratuite**: imposta `trialDays` su un piano. Se rilanci il seed, il piano Pro mensile di esempio prende 14 giorni
- **Codici promozionali**: `STRIPE_ALLOW_PROMOTION_CODES="true"`
- **Stripe Tax**: `STRIPE_AUTOMATIC_TAX="true"`, dopo aver attivato Stripe Tax nel pannello Stripe. Leggi prima [Stripe Tax](./invoices-and-tax.md#stripe-tax): con Tax non attivo il checkout continua a funzionare e non applica nessuna tassa

### Se hai personalizzato il checkout o i pacchetti di Better Auth

La rotta del checkout costruisce i parametri di Stripe in un solo punto, e prove, codici promozionali e tasse sono tre rami lì dentro: uniscili ai tuoi se l'hai sostituita. E aggiorna `better-auth` e `@better-auth/prisma-adapter` insieme: spostati uno alla volta, npm può lasciare nell'albero due copie di `@better-auth/core` con il build ancora verde. `npm ls @better-auth/core` deve stampare una sola versione.
