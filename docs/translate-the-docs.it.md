---
title: Tradurre le guide
description: Una guida tradotta accanto al suo sorgente, e il controllo che dice quando è vecchia.
group: Lingue
translated_from: translate-the-docs.md
source_checksum: 705d4165cef9
---

# Tradurre le guide

Una guida tradotta è un file accanto al suo sorgente con la lingua nel nome:

```
content/docs/getting-started.md      # il sorgente
content/docs/getting-started.it.md   # la versione italiana
```

Non serve registrarla da nessun'altra parte. Una pagina senza variante per la lingua richiesta viene servita in inglese con una nota che lo dice, quindi tradurre una guida e lasciare le altre sei è uno stato previsto e non un lavoro a metà.

## Il frontmatter

Le traduzioni portano il frontmatter anche dove il loro sorgente non ce l'ha, perché devono dichiarare due cose:

```yaml
---
title: Primi passi
description: Da git clone all'app che gira, in circa cinque minuti.
translated_from: getting-started.md
source_checksum: 3954fb6a1cdc
---
```

`source_checksum` è un hash breve del file inglese da cui la traduzione è stata scritta. Non devi calcolarlo: lancia il controllo qui sotto e ti stampa il valore da incollare.

## Tenerle aggiornate

Prima di ogni rilascio:

```bash
npm run check:translations
```

Esce con un codice diverso da zero quando il file inglese è cambiato dopo che una traduzione l'ha registrato, e stampa il checksum aggiornato per ognuna che va sistemata.

Il marcatore è un hash del contenuto e non una revisione git, per una ragione precisa. Un hash di commit significa qualcosa solo dentro la storia in cui è nato, quindi smetterebbe di risolversi nel momento in cui cloni questo kit e cominci la tua. L'hash del file resta valido in qualsiasi repository e non richiede git, per questo funziona anche su un archivio dei sorgenti scaricato da una release. I fine riga sono normalizzati prima del calcolo, così lo stesso file dà lo stesso checksum su Windows e su Linux.

**Questo è il controllo che vale la pena tenere.** Una traduzione vecchia non si rompe mai: continua a rendere, continua a sembrare finita, e diventa in silenzio le istruzioni di una versione precedente del tuo prodotto. L'unico modo per accorgersene leggendo è aprire i due file e confrontarli, quindi non lo fa nessuno.
