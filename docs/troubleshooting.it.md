---
title: Risoluzione dei problemi
description: I problemi più comuni, la causa di ognuno e come si risolve.
group: Per iniziare
translated_from: troubleshooting.md
source_checksum: a8b76c29c023
---

# Risoluzione dei problemi

I problemi più comuni al primo avvio e al primo deploy, ognuno con la causa e la pagina che lo spiega per intero.

## Installazione e avvio

**npm dice di aver saltato degli script d'installazione.** È normale: al kit non servono, e non c'è niente da approvare. Vedi [Primi passi](./getting-started.md#1-clona-e-installa).

**Node stampa un avviso SSL a ogni avvio.** La stringa di connessione finisce con `?sslmode=require`. Cambialo in `?sslmode=verify-full`.

**Un comando di Prisma dice *«The datasource.url property is required in your Prisma config file»*.** Non ha trovato `DATABASE_URL`. Mettila in `.env.local`, il file che leggono sia l'app sia i comandi di Prisma.

**Una pagina mostra una chiave, come `docs.title`, al posto del testo.** Un componente client legge un namespace che la sua area non elenca. Aggiungilo in `src/i18n/scopes.ts`: `npm test` dice il file e l'elenco. Vedi [Lingue](./i18n.md#indirizzi).

## Accesso

**Il pulsante di Google o GitHub non c'è.** Compare solo quando sono impostate entrambe le chiavi di quel provider. Impostale e riavvia il server di sviluppo.

**Il provider rifiuta il reindirizzamento.** L'URL di callback registrato dal provider deve combaciare esattamente con il tuo indirizzo, quindi la produzione ha bisogno del suo, e `NEXT_PUBLIC_APP_URL` deve essere l'indirizzo che le persone visitano, senza barra finale. Vedi [Provider OAuth](./oauth-providers.md).

**Il magic link e il reset della password non ci sono.** Serve un provider email: imposta `RESEND_API_KEY`. Vedi [Email](./email.md).

**Hai impostato il tuo ruolo su `ADMIN` e il pannello di amministrazione non c'è.** La sessione rilegge il ruolo entro un minuto. Aspetta, poi ricarica.

## Email

**Un'email non arriva.** Cerca `[email] <kind> rejected by Resend` nei log del server: contiene il motivo. Su un deploy nuovo di solito è un dominio non ancora verificato. Vedi [Quando un'email non arriva](./email.md#quando-unemail-non-arriva).

## Pagamenti

**Il pagamento è andato a buon fine e il piano è ancora Free.** Il webhook non è arrivato o è stato rifiutato. In locale `stripe listen` deve essere in esecuzione, e `STRIPE_WEBHOOK_SECRET` deve essere il segreto che ha stampato. In produzione è il segreto dell'endpoint nel pannello Stripe, che è un altro. Vedi [Webhook di Stripe](./stripe-webhooks.md).

**Stripe Tax è acceso e non viene applicata nessuna tassa.** Stripe Tax non è attivo nel pannello Stripe, oppure non ha una registrazione per quel luogo. Vedi [Stripe Tax](./invoices-and-tax.md#stripe-tax).

## In produzione

**La migrazione ha dichiarato successo e il sito continua a dare errore.** Probabilmente ha lavorato su un altro database. Leggi l'host e il nome dopo l'ultimo `/` sulla prima riga di `npm run check:deploy`. Vedi [Migrazioni del database](./database-migrations.md).

**Le email e i link di reset puntano a `localhost`.** `NEXT_PUBLIC_APP_URL` non è impostata in produzione. Impostala e rifai il deploy.

**Il modulo contatti rifiuta tutti dopo pochi messaggi.** Fuori da Vercel, il tuo proxy non manda `x-forwarded-for`, quindi tutti i visitatori condividono un solo limite. Vedi [Limitazione delle richieste](./rate-limiting.md#dietro-un-proxy).
