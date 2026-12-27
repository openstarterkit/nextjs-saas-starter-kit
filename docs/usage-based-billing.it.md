---
title: Fatturazione a consumo
description: Far pagare quello che si usa, con un meter di Stripe e una sola funzione.
group: Pagamenti
translated_from: usage-based-billing.md
source_checksum: 7266a777bab2
---

# Fatturazione a consumo

Il kit include un esempio a metrica ridotto all'osso: un aiuto `recordUsage()`, un piano «Pay as you go» disattivo nel seed, e questa guida. Per accenderlo:

1. **Crea un Billing Meter** nel pannello Stripe (Billing → Meters → Create meter). Imposta il nome dell'evento su `api_request`, o uno tuo, e l'aggregazione su Sum.
2. **Crea un prezzo a consumo**: sul tuo prodotto aggiungi un prezzo ricorrente, scegli «Usage-based» e seleziona il meter. Copia l'ID del prezzo in `STRIPE_METERED_PRICE_ID`.
3. **Riesegui il seed e attiva**: lancia `npm run db:seed`, poi imposta `isActive: true` sul piano `metered-example` (modifica il seed o la riga). Il `meterEventName` del piano deve coincidere col nome dell'evento del meter.
4. **Registra il consumo** dal codice lato server, dove avviene la cosa che fatturi:

   ```ts
   import { recordUsage } from "@/lib/usage"

   // per esempio dentro una server action o una route API
   await recordUsage(session.user.id, "api_request")
   ```

   Passa un `identifier` unico quando il chiamante potrebbe riprovare: Stripe lo usa per non contare due volte lo stesso evento. L'aiuto non fa nulla, con un avviso in console, quando Stripe non è configurato o l'utente non ha ancora un cliente Stripe, così il codice strumentato è sicuro ovunque.

Il checkout gestisce i prezzi a consumo da solo (vengono inviati senza quantità). Stripe fattura il consumo accumulato alla fine di ogni periodo.
