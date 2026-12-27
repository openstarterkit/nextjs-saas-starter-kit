---
title: Pagamenti una tantum
description: Piani a vita, metodi di pagamento differiti e rimborsi.
group: Pagamenti
translated_from: one-time-payments.md
source_checksum: 0130125ea4a6
---

# Pagamenti una tantum

Un piano con `interval: "ONE_TIME"` (il piano «Lifetime» del seed) passa invece dal checkout in modalità `payment`:

1. `POST /api/checkout` crea la sessione con `invoice_creation` attivo, così il pagamento compare nello storico delle fatture e nel portale come qualsiasi fattura di abbonamento.
2. Su `checkout.session.completed` il webhook crea una riga `Purchase`, se la sessione è pagata. Con un metodo di pagamento differito (SEPA, ACH, Bacs e simili) la sessione si completa prima che arrivino i soldi, quindi l'acquisto aspetta `checkout.session.async_payment_succeeded`; su `checkout.session.async_payment_failed` non viene concesso niente. Gli eventi ripetuti trovano la riga già presente e non fanno nulla.
3. Parte un'email di conferma tramite Resend, quando è configurato.

## Rimborsi

Su `charge.refunded` il webhook segna l'acquisto come `REFUNDED`, il che toglie il diritto d'accesso. I rimborsi parziali lasciano l'acquisto intatto; solo un rimborso totale lo revoca.

## Chi ha comprato a vita e ha un vecchio abbonamento

Se chi ha comprato a vita ha anche un vecchio abbonamento, la pagina dei pagamenti glielo segnala suggerendo di disdirlo dal portale. Il kit non lo disdice da solo: è una decisione di prodotto che resta tua.
