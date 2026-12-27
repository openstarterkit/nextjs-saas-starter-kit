---
title: Migrazioni del database
description: Applicarle al database giusto, e controllare prima e dopo.
group: In produzione
translated_from: database-migrations.md
source_checksum: 8774956198b4
---

# Migrazioni del database

I build non eseguono le migrazioni. Applicale al database di produzione come passo deliberato, e controlla il database prima e dopo:

```bash
npm run check:deploy        # quali migrazioni mancano a questo database
npm run db:migrate
npm run check:deploy        # deve dire Ready
```

Quei tre girano sul database dei tuoi file env.

## Sulla produzione

**Metti la stringa di connessione sulla stessa riga di ogni comando**, uno alla volta:

```bash
DATABASE_URL="postgresql://..." npm run check:deploy
DATABASE_URL="postgresql://..." npm run db:migrate
DATABASE_URL="postgresql://..." npm run check:deploy
```

```powershell
# PowerShell, dove altrimenti la variabile sopravvive al comando
$env:DATABASE_URL="postgresql://..."; npm run db:migrate; Remove-Item Env:DATABASE_URL
```

Ripeterla non è pignoleria. Impostarla una volta e poi lanciare tre comandi funziona finché quella shell se la tiene, e una shell che l'ha persa non fallisce: ricade sui tuoi file env e migra il database di sviluppo, dichiarando successo. Entrambi i comandi stampano il database a cui si sono collegati prima di fare qualsiasi cosa, `check:deploy` sulla prima riga e Prisma sulla riga `Datasource`. Leggi quella riga ogni volta.

Usa la stringa di connessione diretta, che su Neon è l'host senza `-pooler`. Il controllo legge soltanto, e non applica mai niente.

## Su quale database sei

**L'host non identifica il database.** Su Neon un solo endpoint può servire più database, quindi due stringhe di connessione possono differire solo nel nome dopo l'ultimo `/` e finire su dati completamente diversi. Il controllo li stampa entrambi sulla prima riga, `Checking <host> / <database>`, e `npm run db:migrate` li stampa sulla riga `Datasource`. Leggi la riga intera, non l'host.

## Quando eseguirle

Eseguile prima del primo deploy, e prima di pubblicare ogni release che aggiunge una migrazione, a meno che le sue [note di aggiornamento](./upgrading.md) dicano altrimenti. Poi inserisci i piani una volta sola: `npm run db:seed`.

Dopo un deploy, `/api/health` riporta `schema: { aligned, pending }`, e `npm run smoke -- https://iltuodominio.com` fallisce quando il database è indietro rispetto al build.
