---
title: Aggiornare alla 2.1
description: La tabella account torna allineata a Better Auth 1.7.3.
group: Aggiornare
translated_from: upgrading-2-1.md
source_checksum: 590d39fbdf30
---

# Aggiornare alla 2.1

Come prendere una versione, e cosa promette il suo numero, è in [Aggiornare](./upgrading.md). Prendi le versioni in ordine, dalla più vecchia.

## 2.1.0: la tabella account torna allineata a Better Auth 1.7.3

**Leggi questa sezione se sei sulla 2.0.0, 2.0.1, 2.0.2 o 2.0.3.** Se stai
installando il kit per la prima volta il tuo database nasce dallo schema
attuale e qui non c'è niente che ti riguardi.

### Cosa è cambiato, e non siamo stati noi

Better Auth 1.7.0 aveva aggiunto alla tabella account una colonna `issuer`
obbligatoria e cercava gli account con la coppia `(issuer, accountId)`. La 2.0
di questo kit è stata costruita su quello, e la 2.0.2 ha riparato i valori che
aveva scritto.

Il 5 settembre 2026 Better Auth ha fatto marcia indietro. La loro motivazione,
dalla pull request: una colonna obbligatoria che un database 1.6 già popolato
non può accettare senza un backfill è troppo rischiosa da chiedere a un servizio
in produzione, quindi ripristinare lo schema precedente è la strada meno
dirompente. Gli account tornano a essere identificati da
`(providerId, accountId)`, esattamente come nella 1.6, e si sono impegnati a non
toccare più lo schema core per tutto il resto della v1.

È uscita come `better-auth@1.7.3` il 6 settembre 2026. La loro guida è
[qui](https://www.better-auth.com/docs/guides/1-7-upgrade-guide).

### Cosa si rompe se non fai niente

Better Auth 1.7.3 non scrive mai `issuer`. Una colonna `NOT NULL` senza default
che nessuno scrive rifiuta ogni inserimento, quindi ogni registrazione e ogni
collegamento di un account fallisce. La libreria inoltre controlla lo schema
all'avvio, anche in produzione, e rifiuta le richieste di autenticazione invece
di fallire un inserimento alla volta.

Il tuo lockfile è fermo alla 1.7.2, quindi finché non aggiorni le dipendenze non
si rompe niente. Ed è proprio lì il rischio: il cambiamento arriva vestito da
numero di patch.

### Cosa fare per la tabella account

```bash
git fetch upstream --tags
git merge v2.1.0
npm install
```

Prima di migrare, chiedi al tuo database se può:

```bash
npm run check:deploy
```

È in sola lettura. Dice se la colonna `issuer` è ancora obbligatoria e se due
account condividono la stessa coppia `(providerId, accountId)`, che è l'unica
cosa che può fermare la migrazione. Poi:

```bash
npx prisma migrate deploy
npm run check:deploy
```

La migrazione rilascia l'indice unico prima della colonna, che è l'ordine su cui
insiste la guida di Better Auth: MySQL ricostruisce un indice a cui sparisce una
colonna, trasformando un indice unico composto in un vincolo sul solo
`accountId`, e questo rifiuta un utente che ha lo stesso identificativo presso
due provider diversi. Questo kit è su Postgres, dove non succede, ma l'ordine
non costa niente e l'SQL viene copiato.

Non si perde nulla. L'issuer era una funzione del provider, quindi niente di ciò
che viveva solo in quella colonna esisteva davvero solo lì.

### Se la migrazione si ferma sui duplicati

Nella 1.7.0-1.7.2 due configurazioni di provider potevano condividere un issuer
e finire in un'unica riga. Dalla 1.7.3 ogni provider si tiene la propria riga,
quindi l'indice unico ripristinato non può essere creato finché due righe hanno
la stessa coppia `(providerId, accountId)`. La migrazione controlla prima e si
ferma nominando le coppie, invece di lasciare che sia Postgres a segnalare una
violazione di vincolo alla fine.

Decidi quale riga sopravvive, cancella le altre e rilanciala. Due righe con lo
stesso provider e lo stesso identificativo sono due registrazioni di una sola
identità, quindi tenerle entrambe non ha mai voluto dire niente. La riga da
tenere di solito è quella i cui token vengono da un accesso vero.

### Se preferisci non eliminare ancora la colonna

Allentare il vincolo basta a sbloccare le registrazioni, ed è reversibile:

```sql
ALTER TABLE "Account" ALTER COLUMN "issuer" DROP NOT NULL;
DROP INDEX "Account_issuer_accountId_key";
```

Il kit la elimina perché `prisma/schema.prisma` è lo schema da cui parte ogni
clone, e una colonna che nessuno scrive sopravvivrebbe alla ragione per cui
esiste. La tua copia però è tua.
