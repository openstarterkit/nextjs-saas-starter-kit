---
title: Blog e contenuti
description: Blog MDX su file, con categorie, feed RSS e SEO per ogni articolo.
group: Contenuti ed email
group_description: Il blog e le sue copertine, la newsletter, e l'invio delle email con Resend o con il tuo provider.
translated_from: blog.md
source_checksum: c232cac1db11
---

# Blog e contenuti

Il kit include un blog basato su file: ogni articolo è un file `.mdx` (o `.md`) in `content/blog/`, e pubblicare è un commit. Nessun database, nessun CMS, nessun servizio esterno.

## Scrivere un articolo

Crea un file in `content/blog/`. Il nome del file diventa lo slug dell'indirizzo (`content/blog/mio-articolo.mdx` viene servito su `/blog/mio-articolo`). Il frontmatter porta i metadati:

```mdx
---
title: "Il mio primo articolo"
description: "Compare nell'indice, nei risultati di ricerca e nel feed RSS."
date: "2026-08-01"
category: "Product"
---

Il tuo contenuto qui. Markdown e tabelle GFM funzionano, e trattandosi di file
MDX puoi anche importare e usare componenti React.
```

I campi obbligatori del frontmatter sono `title`, `description`, `date` e `category`. `cover` e `updated` sono facoltativi. Un campo obbligatorio mancante ferma il build con un errore, invece di spedire una scheda rotta. Il tempo di lettura è calcolato per te, e gli articoli sono ordinati dal più recente.

## Immagini di copertina

Aggiungi un `cover` facoltativo al frontmatter. Come le copertine di esempio prendono i tuoi colori, e come usare le tue: [Copertine del blog](./blog-covers.md).

## Categorie

`category` è una stringa libera. Il kit costruisce da solo una pagina per ogni categoria su `/blog/category/[slug]` e la collega da ogni articolo. Tieni l'insieme piccolo: due o tre categorie coprono quasi tutti i prodotti.

## Bozze

Aggiungi `draft: true` al frontmatter per tenere un articolo fuori dall'indice, dalle pagine di categoria, dal feed RSS e dalla sitemap. In sviluppo continua a rendere al suo indirizzo diretto, così puoi vederlo in anteprima.

## RSS

Il feed è generato dallo stesso frontmatter e servito su `/blog/rss.xml`. È dichiarato nei metadati dell'indice del blog, quindi i lettori di feed lo trovano da soli.

## SEO

Ogni articolo imposta i propri metadati, un indirizzo canonico, i tag Open Graph e un blocco JSON-LD `Article`, e riceve un'immagine Open Graph resa al volo (vedi `src/app/og/blog/[slug]/route.tsx`). Gli articoli finiscono in `sitemap.xml` automaticamente.

### Dichiarare che un articolo è stato rivisto

Quando modifichi un articolo già pubblicato, aggiungi una data `updated`:

```yaml
date: "2026-08-10"
updated: "2026-08-31"
```

Imposta `dateModified` nello schema dell'articolo e `lastModified` nel sitemap, e mostra una riga «Updated» accanto alla data di pubblicazione. Senza, una modifica resta invisibile a un crawler fino alla prossima visita naturale, e invisibile a un lettore che sta decidendo se una guida di due mesi fa vale ancora.

Contiene una data sola, la più recente. Se modifichi un articolo tre volte sovrascrivi `updated` ogni volta: non c'è uno storico, e delle revisioni precedenti non resta traccia.

Di proposito non cambia l'ordinamento: il blog resta ordinato per `date`. Spostare `date` in avanti è la scorciatoia da evitare, perché dichiara freschezza mentendo sulla pubblicazione e riporta in cima all'indice un articolo vecchio.

Mettila solo quando è cambiata la sostanza, non per un refuso o un link sistemato. Una data di modifica è un'affermazione, e un sito che la alza a ogni ritocco insegna ai motori di ricerca a non fidarsi più delle sue date, `lastmod` del sitemap compreso. Il costo di abusarne non è una penalizzazione: è perdere il segnale.

Un `updated` anteriore a `date` ferma il build. Quella coppia spedirebbe un `dateModified` precedente al `datePublished`, che è structured data non valido, e un `lastmod` del sitemap che va all'indietro, e nessuno dei due protesta da solo.

## Blocchi di codice

I blocchi vengono colorati **in fase di build** e non spediscono JavaScript per farlo: al browser arriva markup già colorato. Entrambi i temi finiscono nel markup come variabili CSS, quindi la modalità scura cambia insieme al resto della pagina, senza un secondo render e senza sfarfallii.

Se dichiari il file da cui viene lo snippet, il blocco riceve un'intestazione, con l'icona del tipo di file e il bottone copia accanto:

````
```ts title="src/lib/auth.ts"
export const auth = betterAuth({ ... })
```
````

`filename="..."` funziona allo stesso modo. Senza nessuno dei due il blocco resta come è sempre stato, con il bottone copia nell'angolo. Il bottone copia è sempre visibile invece di comparire al passaggio del mouse, perché un comando che esiste solo sotto il puntatore su un telefono non esiste affatto.

Vale anche per le guide in `docs/`, che passano dallo stesso evidenziatore. Lì c'è una cosa da pesare: quei file li rende anche GitHub, che ignora il titolo, quindi un blocco la cui prima riga è un commento `// percorso/del/file` si tiene quel commento invece di spostarlo nell'intestazione, e il nome sopravvive in tutti e due i posti.

I linguaggi sono quelli importati in `src/lib/shiki.ts`. Un blocco in un linguaggio diverso viene reso come testo semplice invece di fallire, e aggiungerne uno significa aggiungere il suo import a quella lista.

## Dove vive il codice

| File | Ruolo |
|---|---|
| `src/lib/blog.ts` | Legge e interpreta i file, espone `getAllPosts`, `getPost`, `getCategories` |
| `src/app/[locale]/(public)/blog/` | Indice, pagina articolo, pagina categoria e la route del feed RSS |
| `content/blog/` | I tuoi articoli |
