---
title: Email
description: Resend di default, i record DNS e cosa fare quando un'email non arriva.
group: Contenuti ed email
translated_from: email.md
source_checksum: 795293781ef1
---

# Email

Il kit invia email per l'accesso con link, il reset della password, il benvenuto, le ricevute e le disdette, il modulo contatti e la newsletter. Tutte escono da un solo file, [`src/lib/email-transport.ts`](../src/lib/email-transport.ts), e il provider di default è Resend.

## Con Resend (il default)

Imposta due variabili, descritte in [Configurazione](./configuration.md):

| Variabile | Note |
|---|---|
| `RESEND_API_KEY` | Accende le email. Senza, l'accesso con link e il reset della password si nascondono, e non parte niente. |
| `EMAIL_FROM` | Il mittente, per esempio `"LaTuaApp <ciao@iltuodominio.com>"`. Il dominio deve essere verificato su Resend. |

Non serve altro.

## I record DNS

La verifica del dominio su Resend imposta SPF e DKIM, non una politica DMARC. Aggiungi anche un record DMARC dal tuo provider DNS, un record `TXT` su `_dmarc.iltuodominio.com` come `v=DMARC1; p=quarantine; rua=mailto:tu@iltuodominio.com`: senza, alcuni provider di posta mettono le email transazionali nello spam, e nessuno dice ai server che le ricevono cosa fare con la posta che si finge spedita dal tuo dominio.

## Quando un'email non arriva

**Guarda nei log.** Resend può rifiutare un messaggio che il kit gli ha passato: il dominio mittente non è ancora verificato, la quota giornaliera del piano è finita, oppure il destinatario è nella lista di soppressione di Resend. Ogni rifiuto viene scritto nei log come `[email] <tipo> rejected by Resend`, con il motivo e il codice di Resend, e mai con l'indirizzo del destinatario. Il modulo contatti avvisa il visitatore quando il suo messaggio non è partito. Il reset della password, il link magico, il cambio email e l'iscrizione alla newsletter invece no, di proposito: rispondono allo stesso modo che un indirizzo sia registrato o no, così nessuno li può usare per scoprire chi ha un account, e un errore visibile in caso di rifiuto annullerebbe questa protezione. Con un dominio non verificato viene rifiutata ogni email fin dalla prima, ed è quindi la causa più probabile su un deploy nuovo.

*Un caso richiede una persona invece di una correzione:* un contatto che si disiscrive viene tolto anche dall'audience di Resend, e se Resend rifiuta la rimozione la riga di log lo dice, perché un broadcast spedito da Resend lo raggiungerebbe lo stesso. Toglilo a mano prima del prossimo invio.

## Il tuo provider

Due funzioni sono tutto il contratto fra il kit e il provider. Le regole da mantenere, con SMTP e Postmark come esempi: [Il tuo provider email](./email-providers.md).

## Messaggi di testo (SMS)

Il kit non invia SMS e non ha l'accesso con il numero di telefono. Se il tuo prodotto ne ha bisogno, il [plugin phone number](https://www.better-auth.com/docs/plugins/phone-number) di Better Auth lo aggiunge: registri il plugin in `src/auth.ts`, esegui la migrazione che richiede e invii tu il codice nella sua callback `sendOTP`, con Twilio o qualunque provider SMS, seguendo la stessa idea della `sendEmail()` descritta in [Il tuo provider email](./email-providers.md).

Prima di accenderlo, due cose che il plugin non può fare per te:

- **Limitare chi può farti inviare un messaggio.** Ogni SMS costa, e dei bot chiedono codici a raffica verso numeri a pagamento (*SMS pumping*) perché sia tu a pagarli. Limita i tentativi per numero e per indirizzo (`checkRateLimit()` del kit in `src/lib/rate-limit.ts` è un punto di partenza) e ammetti solo i Paesi che servi davvero.
- **Tenerlo fuori dalla verifica in due passaggi.** Un numero di telefono si può rubare con un duplicato della SIM. Il kit ha già la verifica in due passaggi con un'app di autenticazione, più sicura: usa gli SMS per verificare un numero o per entrare, non come secondo fattore.
