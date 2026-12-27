---
title: Webhook di Stripe
description: Gli eventi da selezionare, le prove in locale e l'endpoint di produzione.
group: Pagamenti
translated_from: stripe-webhooks.md
source_checksum: 073276837db5
---

# Webhook di Stripe

Il kit viene a sapere dei pagamenti dagli eventi di Stripe, mai dalla pagina su cui torna il cliente. Un solo gestore li riceve tutti, su `/api/webhooks/stripe`.

## Eventi del webhook

Il gestore tratta questi eventi; selezionali quando crei l'endpoint di produzione:

- `checkout.session.completed` (abbonamenti e pagamenti una tantum)
- `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed` (servono solo se attivi un metodo di pagamento differito)
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`
- `charge.refunded`

## Provare in locale

Con le chiavi di test in `.env.local` e la [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Usa la carta `4242 4242 4242 4242` nel checkout. Controlli utili: compra il piano Lifetime e verifica la riga `Purchase` e la fattura nella pagina dei pagamenti; rimanda l'evento (`stripe events resend <event_id>`) e verifica che non si duplichi niente; rimborsa il pagamento dal pannello e verifica che il piano torni Free.

Per vedere una prova gratuita, registrati con un account nuovo e scegli il piano Pro mensile del seed: il Checkout mostra i giorni gratis, e dopo aver pagato con la carta di test la pagina dei pagamenti mostra quando finisce la prova.

## Webhook Stripe in produzione

Crea un endpoint nel pannello Stripe (Developers → Webhooks) che punti a:

```
https://iltuodominio.com/api/webhooks/stripe
```

Iscrivilo agli eventi elencati sopra, copia il signing secret in `STRIPE_WEBHOOK_SECRET` su Vercel, e rifai il deploy. Le chiavi live (`sk_live_...`) solo in produzione.

## La versione dell'API dell'endpoint

**La versione dell'API dell'endpoint deve essere quella del kit.** Il kit fissa la sua versione dell'API di Stripe in `src/lib/stripe.ts` (`apiVersion`), ma l'endpoint ne ha una sua, scelta quando lo crei, e gli eventi che manda hanno la forma di quella. Se le due non combaciano nessuno si lamenta: TypeScript controlla sulla versione del kit, mentre il gestore legge campi che si sono spostati. Scegli la stessa versione quando crei l'endpoint, poi manda qualche evento di prova (`stripe trigger checkout.session.completed`).

**Stripe non permette di cambiare la versione di un endpoint che esiste già.** Dopo un aggiornamento che cambia `apiVersion`, [Aggiornare](./upgrading.md) dice se il tuo endpoint va ancora bene così com'è. Per allinearlo, creane uno nuovo con lo stesso URL, gli stessi eventi e la versione nuova, metti il suo signing secret in `STRIPE_WEBHOOK_SECRET`, fai il deploy, poi disattiva quello vecchio.
