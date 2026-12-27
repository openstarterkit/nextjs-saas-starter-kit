---
title: Collegare più account
description: Un utente con più modi di entrare, e quando il collegamento viene rifiutato.
group: Autenticazione
translated_from: account-linking.md
source_checksum: e9cec58d211d
---

# Collegare più account

Un utente, più modi per entrare:

- **Automatico**: un provider che ha verificato l'indirizzo si aggancia all'account che ce l'ha già. Entra con Google, più avanti con GitHub sullo stesso indirizzo, e finisci sullo stesso account. Il magic link e il flusso con password fanno corrispondere l'email allo stesso modo.
- **Tranne che per gli account con la verifica in due passaggi**, dove la metà automatica viene rifiutata. Better Auth chiede il secondo fattore all'accesso con email e da nessun'altra parte, quindi senza questo un account protetto da password e TOTP potrebbe essere aperto da chiunque controlli un account Google con lo stesso indirizzo: preme «Continue with Google», viene agganciato, ed entra senza password e senza codice, anche non avendo mai collegato Google. Viene rifiutata solo la metà automatica: collegare il provider **tu stesso da Settings** continua a funzionare, perché quella richiesta porta con sé la tua sessione e quando la fai sei già passato dal secondo fattore. La regola sta in quattro booleani, in `src/lib/account-linking.ts`.
- **Manuale**: Dashboard → Settings → **Sign-in methods** mostra i provider collegati con i pulsanti Connect e Disconnect, più un modulo per impostare o cambiare la password. Collegarne uno avvia un normale flusso OAuth mentre sei già dentro, e questo fa sì che l'adapter agganci il nuovo account invece di crearne uno.
- **Protezione dall'autoesclusione**: non puoi scollegare l'unico modo che ti resta per entrare. Il server verifica che sopravviva almeno un metodo: un altro provider, una password, oppure il magic link quando Resend è configurato.
