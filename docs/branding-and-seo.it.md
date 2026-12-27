---
title: Marchio e SEO
description: Nome, colori e logo, e cosa leggono i motori di ricerca dalla tua app.
group: Configurazione
translated_from: branding-and-seo.md
source_checksum: dad78a89ce9b
---

# Marchio e SEO

Cosa cambiare perché l'app sia tua, e cosa ci leggono i motori di ricerca.

## Marchio e tema

Il kit arriva **neutro**: un nome segnaposto e un tema nero con scala di grigi, così si legge come una tela bianca da fare tua. Ci sono due modi per rifarne il marchio.

**Dalla configurazione** (modificando il codice):

- `src/config/site.ts`: nome, tagline, descrizione, email di contatto, link
- `src/components/logo.tsx`: il simbolo del logo (cambia l'icona); la scritta segue `siteConfig.name`
- `src/app/icon.tsx`: la favicon, disegnata con lo stesso simbolo e generata al build, quindi non c'è nessun `.ico` da ridisegnare. Prende da sola il tuo colore d'accento; cambia il simbolo qui quando cambi quello del logo.
- `src/app/globals.css`: i token di colore sotto `:root` e `.dark` (`--primary`, `--primary-2`, `--gradient-brand`)
- `src/app/globals.css`: gli sfondi decorativi dell'hero, `.bg-grid` (griglia tenue) e `.bg-glow` (alone d'accento). Sono puramente estetici, quindi svuotare una regola li toglie ovunque siano usati: hero della landing, pagine di accesso e 404.

**Dall'ambiente** (senza toccare il codice): ogni campo ha un valore neutro di ripiego, quindi imposta solo quello che vuoi cambiare.

| Variabile | Note |
|---|---|
| `NEXT_PUBLIC_BRAND_NAME` | Nome dell'app, mostrato ovunque: scritta del logo, metadati, email. |
| `NEXT_PUBLIC_BRAND_TAGLINE` | Titolo o slogan. Si vede sulla pagina: hero, footer, immagine social, email. |
| `NEXT_PUBLIC_BRAND_DESCRIPTION` | Meta description. |
| `NEXT_PUBLIC_SEO_TITLE` | Titolo per `<title>` e per i risultati di ricerca. Se non lo imposti, il titolo è `nome \| tagline`. Impostalo quando le parole che la gente cerca non sono l'affermazione che vuoi sulla pagina: lo slogan resta dove lo legge una persona, questo lavora per la macchina. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Indirizzo di contatto pubblico. |
| `NEXT_PUBLIC_MAINTAINER_NAME`, `NEXT_PUBLIC_MAINTAINER_URL` | Chi costruisce il prodotto, mostrato in una sezione «Who builds it» nella pagina About. La sezione sparisce del tutto quando il nome non è impostato; l'indirizzo è facoltativo e il nome rende comunque, senza link. |
| `NEXT_PUBLIC_GITHUB_ORG_URL`, `NEXT_PUBLIC_X_URL`, `NEXT_PUBLIC_DISCORD_URL` | Link social (quello di Discord è l'invito a un server); le icone nel footer si nascondono quando non ci sono. |
| `NEXT_PUBLIC_BRAND_WORDMARK_ACCENT` | La porzione del nome da evidenziare col gradiente nel logo. |
| `NEXT_PUBLIC_BRAND_PRIMARY`, `NEXT_PUBLIC_BRAND_PRIMARY_2` | Colori d'accento (esadecimali). Gradiente, alone e immagini Open Graph li seguono da soli. |
| `NEXT_PUBLIC_BRAND_GRADIENT` | Gradiente CSS completo, se preferisci scriverlo invece di farlo derivare. |

Il codice è MIT, quindi usalo per qualsiasi cosa. Il badge «Built with» nel footer è facoltativo (`NEXT_PUBLIC_REMOVE_BRANDING="true"`).

## SEO

Buona parte è già collegata, e segue il tuo marchio invece di chiedere di ripetere le stesse cose:

- **Titoli e descrizioni** per pagina, con `NEXT_PUBLIC_SEO_TITLE` visto sopra per la home quando il titolo cercabile e lo slogan leggibile non coincidono
- **Indirizzi canonici** sulla home, su `/pricing`, `/blog`, `/docs` e su ogni articolo, costruiti da `NEXT_PUBLIC_APP_URL`. **Imposta quella variabile in produzione**: senza, ricade su `localhost` e ogni canonico punta a una macchina che nessuno può raggiungere
- **Dati strutturati**: `Organization` e `FAQPage` sulla home, `Article` su ogni articolo. Il markup delle FAQ è generato dalle stesse domande che modifichi in `src/components/landing/faq.tsx`, quindi rispondere per il tuo prodotto aggiorna entrambe le cose insieme
- **`sitemap.xml` e `robots.txt`** generati dal codice, con le bozze escluse
- **`/llms.txt`**, che descrive il sito alle macchine che lo riassumono, a partire da nome, descrizione e contenuti. `NEXT_PUBLIC_LLMS_SUMMARY` ci aggiunge in cima una frase tua: di' cosa fai e per chi, con le parole che userebbe chi lo sta cercando
- **Ogni guida anche in Markdown**, al suo indirizzo con `.md` in fondo (`/it/docs/billing.md`): è lì che rimanda `/llms.txt`, così un assistente legge il testo e non la pagina. Ai motori di ricerca viene chiesto di non indicizzare queste copie

La sezione FAQ rende su più di una pagina, quindi i dati strutturati vengono emessi solo dove si usa `<FAQ withJsonLd />`, che di default è la home. Se la sposti, sposta anche il flag e tienilo su una pagina sola: la stessa FAQ pubblicata sotto più indirizzi vale meno che sotto uno solo.
