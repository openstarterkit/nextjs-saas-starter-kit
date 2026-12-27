---
title: Pagamenti e abbonamenti
description: Il modello dei dati, gli abbonamenti, i livelli di prezzo e cosa ha pagato un utente.
group: Pagamenti
group_description: Abbonamenti, prove gratuite, pagamenti una tantum e a consumo, tasse e webhook di Stripe.
translated_from: billing.md
source_checksum: e95b50141423
---

# Pagamenti e abbonamenti

Il kit include un'integrazione Stripe completa: abbonamenti ricorrenti con prove gratuite facoltative, pagamenti una tantum (le offerte a vita), un esempio a consumo, codici promozionali, fatture con il loro PDF, e Stripe Tax facoltativo. Tutto gira sul tuo account Stripe e sui tuoi prezzi; i piani inseriti dal seed sono segnaposto da sostituire col listino del tuo prodotto.

## Il modello dei dati

Tre modelli Prisma reggono la fatturazione (vedi `prisma/schema.prisma`):

| Modello | Cosa contiene |
|---|---|
| `Plan` | L'unica fonte di verità per ogni livello vendibile: nome, prezzo, `interval` (`MONTH`, `YEAR` o `ONE_TIME`), l'ID del prezzo su Stripe, le funzioni mostrate sulle schede, `isActive`, e `trialDays` quando il piano offre una prova gratuita. |
| `Subscription` | Una riga per utente abbonato, tenuta allineata dal webhook: stato, periodo corrente, flag di disdetta, e `trialEndsAt` quando l'abbonamento è partito con una prova. |
| `Purchase` | Una riga per pagamento una tantum, creata dal webhook. L'ID del PaymentIntent di Stripe è unico, il che rende innocui i tentativi ripetuti del webhook. |

Per sapere cosa ha un utente, chiama `getEntitlement(userId)` da `src/lib/billing.ts`. Restituisce `lifetime`, `subscription` o `free` (a vita vince quando ci sono entrambi) ed è lo schema da copiare quando devi proteggere una tua funzione:

```ts
import { getEntitlement } from "@/lib/billing"

const entitlement = await getEntitlement(session.user.id)
if (entitlement.kind === "free") {
  // mostra l'invito a passare a un piano
}
```

Ogni abbonamento e acquisto appartiene a un utente: il kit non ha organizzazioni. Se il tuo prodotto vende a team, vedi [Team e organizzazioni](./authentication.md#team-e-organizzazioni).

## Abbonamenti

Il flusso: l'utente sceglie un piano su `/dashboard/billing`, `POST /api/checkout` valida il prezzo contro la tabella `Plan` e apre Stripe Checkout in modalità `subscription`, e il webhook (`/api/webhooks/stripe`) crea o aggiorna la riga `Subscription` quando arriva `checkout.session.completed`. Cambi di piano, disdette e metodi di pagamento li gestisce il Customer Portal di Stripe (`POST /api/billing/portal`): il kit **non** include logica di rateo dentro l'app, di proposito.

Un utente con un abbonamento attivo non può avviare un secondo checkout; l'API risponde 400 e lo manda al portale.

## Prove gratuite

Imposta `trialDays` su un piano e il checkout offre quei giorni gratis, una volta per cliente: [Prove gratuite e codici promozionali](./trials-and-promotions.md).

## Codici promozionali

Un interruttore mostra il campo del codice nel Checkout: [Prove gratuite e codici promozionali](./trials-and-promotions.md#codici-promozionali).

## Pagamenti una tantum

Un piano con `interval: "ONE_TIME"` si paga una volta e non si rinnova mai: [Pagamenti una tantum](./one-time-payments.md).

## Più livelli di prezzo

Le schede su `/dashboard/billing` rendono ogni riga `Plan` attiva, con l'interruttore mensile/annuale quando esistono entrambi gli intervalli e un'etichetta «Pay once» sui piani una tantum. Per cambiare il listino modifichi dati, non componenti: aggiorni `prisma/seed.ts` (o le righe direttamente) e l'interfaccia segue.

Accanto a queste c'è una scheda facoltativa per la vendita assistita, `src/components/billing/enterprise-card.ts`, che non è una riga `Plan` e non avvia nessun checkout. Segue anche lei l'interruttore: imposta il suo blocco `yearly` per mostrare una cifra diversa sul lato annuale, per esempio `$500` «al mese» contro `$5.000` «all'anno». Lascia fuori `yearly` e la scheda dice la stessa cosa da entrambe le parti.

## Fatturazione a consumo

C'è un esempio a metrica, disattivo, con la funzione che registra il consumo: [Fatturazione a consumo](./usage-based-billing.md).

## Fatture

La pagina dei pagamenti le elenca con il loro PDF: [Fatture e tasse](./invoices-and-tax.md).

## Stripe Tax

Un interruttore, dopo una configurazione dal lato di Stripe che è facile dimenticare: [Fatture e tasse](./invoices-and-tax.md#stripe-tax).

## Eventi del webhook

Tutto quello che c'è qui sopra è tenuto allineato da un solo webhook: [Webhook di Stripe](./stripe-webhooks.md) ha gli eventi da selezionare, l'endpoint di produzione e la sua versione dell'API.

## Provare in locale

Con le chiavi di test e la Stripe CLI: [Webhook di Stripe](./stripe-webhooks.md#provare-in-locale).

## Senza Stripe

Tutto degrada con eleganza quando `STRIPE_SECRET_KEY` non è impostata: la pagina dei pagamenti rende con i pulsanti di checkout disattivati, la lista delle fatture si spiega da sola, `recordUsage()` non fa nulla, e `/api/checkout` risponde con un 503 chiaro. Gli interruttori dei codici promozionali e di Stripe Tax non hanno effetto senza una chiave. Anche la modalità demo (`DEMO_MODE="true"`) disattiva il checkout, così la demo pubblica può mostrare l'interfaccia dei pagamenti su dati di esempio senza un account Stripe.
