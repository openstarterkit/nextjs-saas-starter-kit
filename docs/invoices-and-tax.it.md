---
title: Fatture e tasse
description: L'elenco delle fatture, e Stripe Tax con la configurazione che richiede prima.
group: Pagamenti
translated_from: invoices-and-tax.md
source_checksum: 4fa296c2f286
---

# Fatture e tasse

Le fatture arrivano da Stripe così come sono. Le tasse sono spente finché non le accendi.

## Fatture

La pagina dei pagamenti elenca le ultime dieci fatture da Stripe, ognuna con il totale nella sua valuta, lo stato, un link alla fattura online e un link al PDF.

## Stripe Tax

Imposta `STRIPE_AUTOMATIC_TAX="true"` e il Checkout attiva il calcolo automatico delle tasse, chiede un indirizzo di fatturazione e raccoglie le partite IVA. L'indirizzo e la ragione sociale inseriti nel Checkout vengono salvati sul cliente Stripe, cosa che Stripe richiede per entrambe le funzioni.

**Configura Stripe Tax prima di accenderlo**: nel pannello Stripe attiva Tax con l'indirizzo della sede e aggiungi una registrazione per ogni luogo in cui riscuoti le tasse. È la parte da leggere due volte, per come fallisce: **con Stripe Tax non attivo, Stripe non rifiuta il checkout.** Crea la sessione, raccoglie l'indirizzo e non applica nessuna tassa, e la fattura registra il motivo come `not_collecting`. Per questo al checkout il kit chiede a Stripe le impostazioni di Tax e, finché non sono attive, scrive nei log un avviso con quello che manca. Non blocca mai un pagamento.

Cosa non fa:

- **Non è gratis**: Stripe fa pagare Tax a transazione, in aggiunta alle sue commissioni abituali. La cifra aggiornata è sulla loro pagina dei prezzi, e vale la pena leggerla prima di accenderlo
- **Non ti registra da nessuna parte.** Se devi registrarti, e dove, è una domanda per il tuo commercialista
- Riscuote **solo dove hai aggiunto una registrazione**; altrove la tassa è zero
- Se un prezzo include la tassa o la aggiunge sopra si decide sul prezzo in Stripe. **Un prezzo senza comportamento fiscale impostato viene trattato come tassa esclusa**
