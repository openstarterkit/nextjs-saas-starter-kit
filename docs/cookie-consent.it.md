---
title: Consenso ai cookie
description: Quando serve un banner, come si accende e cosa fa.
group: Configurazione
translated_from: cookie-consent.md
source_checksum: d3e24eb09abb
---

# Consenso ai cookie

**Di serie non c'è niente per cui chiedere il consenso**: l'unico cookie è quello della sessione, strettamente necessario, e Vercel Analytics non usa cookie. Per questo il banner parte spento, e la pagina `/cookies` d'esempio dice che non serve.

## Accenderlo

**Accendilo il giorno in cui aggiungi qualcosa che imposta cookie o traccia i visitatori**: Google Analytics, un pixel pubblicitario, una chat. Imposta `NEXT_PUBLIC_COOKIE_CONSENT="true"` e carica quegli script con `<ConsentScript>` al posto di `next/script`:

```tsx
import { ConsentScript } from "@/components/consent/consent-script"

<ConsentScript src="https://www.googletagmanager.com/gtag/js?id=G-XXXX" strategy="afterInteractive" />
```

Uno script avvolto così parte solo dopo che il visitatore ha scelto *Accept*. Con la variabile spenta `<ConsentScript>` è un normale `next/script`, quindi usarlo non costa niente finché non serve.

![Il banner dei cookie in basso a sinistra di una pagina, con i bottoni Reject e Accept uguali e il link alla Cookie Policy](../public/media/cookie-consent.webp "Con NEXT_PUBLIC_COOKIE_CONSENT=\"true\": il banner sta sopra la pagina senza coprirla.")

## Cosa fa il banner

Segue le linee guida 2021 del Garante, fra le più severe in Europa. *Accept* e *Reject* hanno lo stesso aspetto, chiuderlo vale come rifiuto, lo scroll non è consenso, e non copre la pagina. La scelta resta salvata per sei mesi in un cookie tecnico, `cookie_consent`, e *Cookie settings* riapre il banner. Quando un visitatore ritira il consenso la pagina si ricarica, perché uno script già partito non si può scaricare; i cookie che ha impostato tocca a lui cancellarli. Con la variabile accesa la pagina `/cookies` descrive anche i cookie facoltativi: adattala a quello che carichi davvero.

## Nessun banner, o un banner con le categorie

**Preferisci nessun banner?** Usa analytics senza cookie, come Vercel Analytics (già nel kit) o Plausible, e lascia la variabile spenta. **Ti servono le categorie** (analytics e marketing separati)? Il banner è un sì o un no unico, adatto a una finalità sola. Se carichi script per finalità diverse o di più terze parti, il Garante chiede anche di poterli scegliere uno per uno, quindi aggiungi le categorie prima di andare online. Il banner è un solo componente in `src/components/consent/`, abbastanza piccolo da estendere; per una gestione completa del consenso, [vanilla-cookieconsent](https://github.com/orestbida/cookieconsent) è un'opzione open source matura.
