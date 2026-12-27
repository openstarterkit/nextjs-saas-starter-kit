---
title: Verifica in due passaggi
description: I codici da un'app di autenticazione, i codici di backup e come far rientrare qualcuno.
group: Autenticazione
translated_from: two-factor.md
source_checksum: 67ef0032da6a
---

# Verifica in due passaggi

Ogni account con una password può attivare un secondo fattore da Dashboard → Settings: un codice a sei cifre da un'app di autenticazione (TOTP, RFC 6238). È self-hosted, quindi nessun fornitore esterno e nessuna bolletta di SMS. Il nome che i tuoi utenti leggeranno dentro la loro app viene da `siteConfig.name`, motivo per cui conviene impostarlo prima che qualcuno attivi tutto questo.

**L'attivazione è in due passi di proposito.** Il primo salva un segreto non verificato e mostra il QR, la chiave da digitare e dieci codici di backup; solo un codice corretto dall'app lo accende davvero. Un'attivazione abbandonata a metà lascia quindi l'account esattamente com'era, ed è la differenza fra una funzione e un'esclusione.

## Cosa chiede il codice e cosa no

| Modo di entrare | Secondo fattore |
|---|---|
| Email e password | **Richiesto.** La password da sola non apre nessuna sessione |
| Magic link | **Non viene proprio inviato** agli account con la verifica attiva |
| Google / GitHub | **Non richiesto**: il provider lo fa già meglio |
| Accesso dev / demo | Non richiesto, e l'account demo non può attivarla |

Tre di queste righe sono decisioni, non impostazioni predefinite, e ognuna merita una frase.

**Il magic link viene trattenuto** perché apre una sessione direttamente: per un account con la verifica attiva sarebbe un modo di girare intorno proprio alla cosa che il suo proprietario ha acceso. Nessuno resta chiuso fuori, perché per attivare la verifica serve comunque una password. La risposta è identica a quella normale (stesso reindirizzamento, nessun messaggio), così non la si può usare per chiedere se un indirizzo ha un account o se quell'account ha la verifica attiva; al posto della spiegazione c'è una riga sulla pagina di accesso, rivolta a tutti.

**Il reset della password non è lo stesso buco**, e vale la pena sapere perché: dopo un reset si rientra comunque da email e password, che il codice lo chiedono.

**A chi entra con Google o GitHub non chiediamo un secondo fattore**, perché il secondo fattore dalla parte del provider è compito del provider, e lo fa meglio. Ma la metà automatica del collegamento degli account viene rifiutata per questi account: vedi [Collegare più account](./account-linking.md).

**Gli accessi dev e demo** aprono una sessione senza verificare niente, quindi un controllo lì sorveglierebbe una porta senza serratura. A tenerli al sicuro è quello che li ha sempre tenuti al sicuro: dev è rifiutato fuori dallo sviluppo, demo esiste solo quando `DEMO_MODE` è attivo. In più l'account demo non può attivare la verifica in due passaggi, perché il ripristino notturno lascerebbe il visitatore successivo con un fattore che nessuno possiede.

## Codici di backup

Dieci, ognuno valido per un solo accesso e consumato quando lo usi. Si vedono **una volta sola**, in fase di attivazione, e non sono più recuperabili: rigenerarli sostituisce l'intera serie e i vecchi smettono di funzionare subito.

Sono generati in maiuscolo e senza `0`, `O`, `1` e `I` (`src/lib/backup-codes.ts`), perché finiscono scritti su carta e vengono ridigitati il giorno in cui il telefono non c'è più; a chi li digita si perdonano minuscole, spazi e trattino mancante, mai un codice sbagliato. Sono conservati **cifrati** con `AUTH_SECRET`, come il segreto TOTP stesso, ed è l'unica conseguenza operativa da conoscere prima di ruotare quella variabile: ruotarla rende illeggibili tutti i segreti e tutti i codici di backup.

## Se sono spariti sia il telefono sia i codici

Non esiste un modo di rientrare da soli, e la schermata di accesso lo dice invece di lasciare che qualcuno tenti combinazioni a mezzanotte. Un amministratore azzera il secondo fattore per quell'utente:

```sql
DELETE FROM "TwoFactor" WHERE "userId" = '...';
UPDATE "User" SET "twoFactorEnabled" = false WHERE id = '...';
```

Verifica chi te lo sta chiedendo prima di eseguirla. Quella query è l'intero percorso di recupero, ed è esattamente il motivo per cui non deve essere raggiungibile da un modulo.
