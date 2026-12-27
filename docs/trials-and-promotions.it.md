---
title: Prove gratuite e codici promozionali
description: Giorni gratis una volta per cliente, e codici sconto al checkout.
group: Pagamenti
translated_from: trials-and-promotions.md
source_checksum: 723e565fbca1
---

# Prove gratuite e codici promozionali

Due modi per far entrare qualcuno pagando meno: giorni gratis all'inizio di un abbonamento, e un codice sconto al checkout.

## Prove gratuite

Imposta `trialDays` su un `Plan` (il piano Pro mensile del seed ne ha 14) e il checkout offre quei giorni gratis, tramite `subscription_data.trial_period_days`.

- **Una prova per cliente.** `trialDaysFor()` in `src/lib/billing.ts` non dà la prova a chi ha già una riga `Subscription`, e un abbonamento disdetto la sua riga la conserva. Senza questa regola, disdire e rifare il checkout farebbe ripartire la prova ogni volta. Le schede dei piani applicano la stessa regola, quindi promettono una prova solo a chi il checkout la darà davvero
- **La carta si inserisce subito**, che è il comportamento predefinito del Checkout. Il primo addebito arriva quando la prova finisce, senza un secondo passaggio per il cliente
- **Durante la prova** l'abbonamento è `TRIALING`, che per `getEntitlement` vale come accesso. La pagina dei pagamenti mostra la data di fine, e l'email di conferma dice quando arriva il primo addebito
- **Le email di promemoria prima della fine della prova le manda Stripe**: attivale nel pannello Stripe, nelle impostazioni di Billing, invece di scriverne di tue
- I piani una tantum non hanno mai la prova

## Codici promozionali

Imposta `STRIPE_ALLOW_PROMOTION_CODES="true"` e il Checkout mostra il campo per il codice. Crea i coupon e i loro codici nel pannello Stripe (Product catalog → Coupons). L'interruttore è spento di default perché il campo compare anche quando non esiste nessun codice, e un campo vuoto manda i clienti a cercare uno sconto che non c'è.

Uno sconto attivo compare nella pagina dei pagamenti: la percentuale o l'importo, quanto dura, e il codice che l'ha applicato. Viene letto da Stripe quando la pagina si carica, quindi un coupon che chiudi su Stripe sparisce dalla pagina senza webhook e senza migrazioni.

Un coupon che dura un certo numero di mesi li conta da quando viene applicato, prova compresa: tre mesi applicati all'inizio di una prova di 14 giorni coprono circa due mesi e mezzo pagati.
