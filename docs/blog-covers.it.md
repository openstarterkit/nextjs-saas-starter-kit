---
title: Copertine del blog
description: Copertine che seguono i tuoi colori, oppure disegni tuoi.
group: Contenuti ed email
translated_from: blog-covers.md
source_checksum: 5a73d9957444
---

# Copertine del blog

Aggiungi un `cover`, se vuoi:

```mdx
cover: "/blog/covers/mio-articolo.svg"
```

Compare come miniatura nell'indice del blog e come banner in cima all'articolo. Gli articoli senza `cover` rendono benissimo come solo testo.

Gli articoli di esempio portano copertine vettoriali che prendono il tuo colore d'accento. I sorgenti vivono in `content/blog/covers/*.svg`, disegnati in grigi neutri con due segnaposto, `__ACCENT_1__` e `__ACCENT_2__`, e una route li riempie col tuo marchio prima di servirli sotto `/blog/covers/`. Quindi il kit arriva in scala di grigi, e impostando `NEXT_PUBLIC_BRAND_PRIMARY` (più `_2`) le ridipinge tutte insieme, senza un file da ridisegnare. Pesano poche centinaia di byte l'una, restano nitide su qualsiasi schermo e non hanno licenze.

## Disegni tuoi

Preferisci disegni tuoi? Metti un file in `public/blog/covers/` e punta `cover` lì: un file statico vince sulla route, quindi fotografie e PNG esportati funzionano esattamente come prima.

Nota che questo non c'entra con l'anteprima social: ogni articolo riceve comunque un'immagine Open Graph generata al volo per quando il link viene condiviso, che abbia una copertina o no.

## Prima di sostituirle con immagini generate

Le copertine incluse sono forme vettoriali astratte: nessuna persona, nessun luogo, niente di fotorealistico. Vale la pena pensarci prima di rimpiazzarle con l'output di un modello di immagini.

Dal 2 agosto 2026 l'AI Act europeo chiede a chi pubblica contenuti generati o manipolati dall'intelligenza artificiale, di un certo tipo, di dichiararlo. La norma riguarda i contenuti che somigliano a persone, oggetti o luoghi reali e che passerebbero per autentici, quindi la geometria astratta ne resta fuori e queste copertine non pongono alcuna domanda. Un'immagine generata fotorealistica può invece rientrarci, e ciò che conta è **quando** l'immagine è stata generata, quindi tutto quello che produci da qui in avanti merita un secondo sguardo.

Non è un motivo per evitare le immagini generate e non è un parere legale. È un avviso: quella scelta porta con sé una domanda che le copertine incluse non hanno, e la domanda diventa tua nel momento in cui pubblichi. Se preferisci non avercela, tieni le copertine vettoriali o usa fotografie tue.
