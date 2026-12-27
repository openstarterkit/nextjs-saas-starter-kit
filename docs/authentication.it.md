---
title: Autenticazione
description: Magic link, email e password, sessioni e cambio dell'indirizzo email.
group: Autenticazione
group_description: Accesso con Google, GitHub, magic link e password, verifica in due passaggi, sessioni e limiti.
translated_from: authentication.md
source_checksum: c247ba89add9
---

# Autenticazione

Il kit offre quattro modi per accedere, tutti collegati alla stessa riga `User`, così qualsiasi combinazione funziona su un solo account. Better Auth con sessioni su database e l'adapter Prisma (`src/auth.ts`). Le sessioni sono righe, quindi revocarne una significa cancellarla.

| Metodo | Richiede | Note |
|---|---|---|
| OAuth Google / GitHub | le credenziali di un'app OAuth | Vedi [Provider OAuth](./oauth-providers.md) |
| Magic link (senza password) | `RESEND_API_KEY` | Link monouso via email, valido 15 minuti |
| Email e password | niente | Hash bcrypt, con un flusso di reset completo |
| Accesso di sviluppo | `NODE_ENV=development` | Amministratore con un clic, mai attivo in produzione |


Sopra a ognuno di questi, un account con una password può richiedere un **secondo fattore**: vedi [Verifica in due passaggi](./two-factor.md), che dice anche quale dei quattro modi di entrare lo chiede e quale no.
Un deploy dimostrativo pubblico (`DEMO_MODE="true"`) sostituisce tutto questo con account condivisi a un clic. Le pagine di registrazione e di reset della password restano visibili come vetrina, ma i loro moduli sono disattivati, con un avviso che spiega perché, e anche le server action rifiutano gli invii in demo: così nessun visitatore può far partire email o creare account dalla tua demo.

## Magic link

La pagina di accesso manda un link monouso («Email me a sign-in link»). Sotto c'è il plugin magic link di Better Auth con un `sendMagicLink` personalizzato, così l'email usa lo stesso modello con il tuo marchio delle transazionali (`src/lib/email.ts`). I link valgono 15 minuti e si consumano al primo uso. Cliccare il link imposta anche `emailVerified` sull'utente.

Se `RESEND_API_KEY` non è impostata, il pulsante si nasconde da solo e il provider non viene registrato.

## Email e password

- **Registrazione** (`/signup`): validata con Zod (`src/lib/password.ts`, da 8 a 72 caratteri), con hash bcrypt (costo 12, tramite `bcryptjs` in JavaScript puro: nessuna compilazione nativa). Quando Resend è configurato, la registrazione manda un magic link che verifica l'indirizzo e completa il primo accesso in un colpo solo; senza Resend ti fa entrare direttamente.
- **Accesso**: ogni modo di fallire (indirizzo sconosciuto, account solo OAuth, password sbagliata) restituisce lo stesso messaggio generico, così il modulo non si può usare per scoprire quali email hanno un account.
- **Reset** (`/forgot-password` → link via email → `/reset-password`): i token sono valori casuali da 32 byte, e il database ne conserva solo l'hash SHA-256. Scadono dopo 30 minuti e valgono una volta sola, consumati nella stessa transazione che sostituisce l'hash della password.

### Limite di frequenza, detto onestamente

Accesso, registrazione, magic link e richieste di reset sono limitati di default, nella memoria di ogni istanza. Cosa protegge questo limite, e come condividerlo fra le istanze: [Limitazione delle richieste](./rate-limiting.md).

### Una nota sulle sessioni

Le sessioni sono **righe nel database**, una per accesso, e portano con sé l'indirizzo IP e lo user agent con cui sono nate. Revocarne una è cancellarla, con effetto immediato e ovunque. Fino alla v2.0 erano JWT senza stato con un contatore `sessionVersion` che fingeva quella possibilità: la colonna non c'è più, e non serve più.

Resta un compromesso voluto. `session.cookieCache` (60 secondi, in `src/auth.ts`) tiene la sessione in un cookie firmato per un minuto, così rileggerla non costa una query a ogni richiesta. Una sessione revocata altrove può quindi restare viva su un altro dispositivo fino a quel minuto: stessa finestra che aveva il vecchio contatore, una riga di configurazione invece di tre file. Il reset della password continua a chiudere subito tutte le altre sessioni (`revokeSessionsOnPasswordReset`), e il ruolo viene letto dalla riga, quindi promuovere o degradare qualcuno raggiunge una sessione già aperta entro lo stesso minuto senza disconnetterla.

### Sessioni attive, in Impostazioni

Dashboard → Impostazioni elenca ogni sessione dell'account con il dispositivo, il browser e l'indirizzo IP con cui è nata, quella corrente marcata, e un bottone per chiudere una qualsiasi delle altre. È una vista su righe che c'erano già dalla 2.0, non qualcosa di nuovo da conservare.

La lista viene letta dalle tue righe `Session` con Prisma, non tramite `listSessions` di Better Auth. Quell'endpoint pretende una sessione creata da meno di `freshAge`, un giorno per impostazione predefinita, e a qualunque cosa sia più vecchia risponde «Session is not fresh», che è lo stato normale di chi ha fatto l'accesso ieri. Una card che esiste per il momento in cui sospetti che un dispositivo non sia tuo non può essere quella che smette di funzionare dopo un giorno. Chiudere una sessione passa ancora dalla libreria, che la legge dal database invece che dalla cache del cookie.

Altri due dettagli vale la pena conoscerli. Quello che il browser invia è l'**id della sessione** di `revokeSession`, mai il token: il token è la credenziale, e una pagina che lo stampa consegna una sessione funzionante a qualsiasi cosa sappia leggere il DOM o uno screenshot. E la riga del dispositivo è una lettura dello user agent (`src/lib/user-agent.ts`), che è una stringa scelta liberamente dal client: serve a far riconoscere a qualcuno il proprio portatile, non a dimostrare niente.

La sessione corrente non si chiude dalla lista, perché il bottone per farlo si chiama "Log out" ed esiste già.

**In una demo pubblica** (`DEMO_MODE="true"`) gli account sono condivisi, quindi la lista contiene le sessioni di tutti i visitatori. Restano, perché vedere altre persone nella demo è proprio il punto, ma solo la tua riga ha l'indirizzo completo: le altre ne mostrano la prima metà (`203.0.•••.•••`, i primi due gruppi di un IPv6), tagliata sul server così l'indirizzo completo non arriva mai alla pagina, con quanto tempo fa al posto del minuto. Una riga in cima conta le persone entrate nell'ultima ora, e chiudere le sessioni è disattivato, nella pagina e nelle due azioni, perché disconnetterebbe uno sconosciuto. La pagina di accesso della demo lo dice, con il link all'informativa sulla privacy.

## Cambiare il proprio indirizzo email

Dashboard → Impostazioni → Metodi di accesso. L'indirizzo non cambia all'invio del form: cambia quando viene cliccato il link mandato al **nuovo** indirizzo, che è l'unico modo di sapere che chi lo sta chiedendo può leggere la posta lì.

Un secondo messaggio va al **vecchio** indirizzo, a dire cosa è stato richiesto. Non è un veto, è un avviso: chi mette le mani su una sessione viva non deve poter spostare un account altrove in silenzio. Se quel messaggio arriva e non l'hai chiesto tu, la cosa da fare subito dopo è il reset della password.

La risposta è la stessa sia che il nuovo indirizzo appartenga già a un altro account sia che non ci appartenga, per lo stesso motivo per cui il form di accesso dà un solo messaggio per ogni fallimento: un form che risponde in modo diverso è un modo per chiedere al sito chi è registrato.

## Verifica in due passaggi

Ogni account con una password può aggiungere un codice da un'app di autenticazione, da Dashboard → Settings. Cosa chiede il codice, i codici di backup e come far rientrare qualcuno: [Verifica in due passaggi](./two-factor.md).

## Collegare più account

Un utente può entrare in più modi, sullo stesso account: [Collegare più account](./account-linking.md).

## Aggiungere un altro provider OAuth

Google e GitHub sono già collegati. Per un altro, vedi [Provider OAuth](./oauth-providers.md#aggiungere-un-altro-provider-oauth).

## Team e organizzazioni

OpenStarterKit è pensato per una persona che gestisce il proprio prodotto: ogni account, abbonamento e progetto appartiene a un utente, e i ruoli sono `USER` e `ADMIN`. Se la tua app ha bisogno dei team, hai tre strade:

- **Costruire le organizzazioni da te**, sopra il modello `User` e il confine `@/lib/auth`.
- **Usare il [plugin organization](https://www.better-auth.com/docs/plugins/organization)** che arriva con Better Auth: organizzazioni, membri, inviti e ruoli, con l'interfaccia e il billing lasciati a te.
- **Usare [OSK Pro](https://openstarterkit.dev/pro)**, che aggiunge team, ruoli, inviti e billing del team sopra questo kit.
