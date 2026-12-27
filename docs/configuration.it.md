---
title: Configurazione
description: "Ogni variabile d'ambiente spiegata: database, OAuth, Stripe, email, marchio."
group: Configurazione
group_description: Ogni variabile d'ambiente spiegata, il tuo marchio e i tuoi colori, e un banner dei cookie se ti serve.
translated_from: configuration.md
source_checksum: cfd283b390a7
---

# Configurazione

Ogni variabile vive in [.env.example](../.env.example) con i commenti accanto. Copialo in `.env.local` e riempi quello che ti serve: ogni funzione si accende quando le sue variabili sono impostate, e resta spenta in silenzio quando non lo sono.

## Database

| Variabile | Note |
|---|---|
| `DATABASE_URL` | Stringa di connessione PostgreSQL. Con Neon, qui va quella pooled. |
| `DIRECT_URL` | Il kit non la legge. Prisma 7 prende la connessione da `DATABASE_URL` in `prisma.config.ts`, sia per l'app sia per le migrazioni: per migrare sulla connessione diretta, non pooled, imposta `DATABASE_URL` su quella per il solo comando, come mostra [Migrazioni del database](./database-migrations.md#sulla-produzione). |

## Nucleo dell'autenticazione

| Variabile | Note |
|---|---|
| `AUTH_SECRET` | Firma il cookie di sessione e cifra i codici di backup del secondo fattore. Generala con `openssl rand -base64 32`. Cambiarla fa uscire tutti, e i codici di backup generati col valore precedente smettono di funzionare. |
| `NEXT_PUBLIC_APP_URL` | Indirizzo canonico dell'app (`http://localhost:3000` in sviluppo). Usato nelle email e nei link di reset. |

## Provider OAuth

| Variabile | Note |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Facoltative. Impostate entrambe, compare il pulsante di Google. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Facoltative. Impostate entrambe, compare il pulsante di GitHub. |

Dove crearle, e l'URL di callback che ogni provider chiede: [Provider OAuth](./oauth-providers.md).

## Email (Resend)

| Variabile | Note |
|---|---|
| `RESEND_API_KEY` | Abilita tutta la posta in uscita: benvenuto, abbonamento, **accesso con magic link** e **reset della password**. Senza, quei due flussi di accesso si nascondono nell'interfaccia. |
| `EMAIL_FROM` | Identità del mittente, per esempio `"LaTuaApp <ciao@iltuodominio.com>"`. Il dominio deve essere verificato su Resend. |

Come si prepara: apri un account su [resend.com](https://resend.com), verifica il dominio, crea una chiave API. Il record DMARC da aggiungere, e cosa fare quando un'email non arriva, sono in [Email](./email.md). Un altro provider (SMTP, Postmark, SES): vedi [Il tuo provider email](./email-providers.md).

## Stripe

1. Apri un account su [stripe.com](https://stripe.com) e copia la **Secret key** in `STRIPE_SECRET_KEY` (e la publishable key in `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
2. Crea prodotti e prezzi nel pannello Stripe. Il seed include sei piani di esempio (Starter e Pro nelle varianti mensile e annuale, un piano Lifetime una tantum, e un esempio a consumo disattivo) così il checkout funziona subito; sostituiscili coi tuoi.
3. Copia gli ID dei prezzi in `STRIPE_STARTER_PRICE_ID`, `STRIPE_STARTER_YEARLY_PRICE_ID`, `STRIPE_PRO_PRICE_ID`, `STRIPE_PRO_YEARLY_PRICE_ID` e `STRIPE_LIFETIME_PRICE_ID` (oppure modifica `prisma/seed.ts`), poi lancia `npx prisma db seed`. `STRIPE_METERED_PRICE_ID` serve solo se attivi l'esempio a consumo (vedi [Fatturazione a consumo](./usage-based-billing.md)).
4. Webhook in locale, con la [Stripe CLI](https://stripe.com/docs/stripe-cli):

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Copia il signing secret in `STRIPE_WEBHOOK_SECRET`. I webhook di produzione sono in [Webhook di Stripe](./stripe-webhooks.md#webhook-stripe-in-produzione); come funzionano i flussi di pagamento (abbonamenti, una tantum, a consumo) è in [Pagamenti](./billing.md).

Due interruttori facoltativi, spenti finché non valgono `"true"`:

| Variabile | Note |
|---|---|
| `STRIPE_ALLOW_PROMOTION_CODES` | Mostra il campo del codice promozionale nel Checkout. Vedi [Codici promozionali](./trials-and-promotions.md#codici-promozionali). |
| `STRIPE_AUTOMATIC_TAX` | Attiva Stripe Tax nel Checkout. Prima attiva Stripe Tax nel pannello Stripe: con Tax non attivo il checkout funziona lo stesso e non applica nessuna tassa. Vedi [Stripe Tax](./invoices-and-tax.md#stripe-tax). |

## Limitazione delle richieste

| Variabile | Note |
|---|---|
| `UPSTASH_REDIS_REST_URL` | Facoltativa. Se non impostata, i limiti vivono nella memoria di ogni istanza: su serverless una richiesta che atterra altrove riparte da zero. |
| `UPSTASH_REDIS_REST_TOKEN` | Facoltativa. Impostandole entrambe gli stessi contatori si spostano su Upstash Redis, condivisi da ogni istanza e regione. |

Cosa protegge ogni limite, e quale guadagna di più da un archivio condiviso: [Limitazione delle richieste](./rate-limiting.md).

## Interruttori ed extra

| Variabile | Note |
|---|---|
| `DEMO_MODE` | `"true"` trasforma il deploy in una demo pubblica: account condivisi a un clic, OAuth reale disattivato, moduli di accesso via email nascosti. Usa un database isolato. Vedi [Una demo pubblica](./public-demo.md). |
| `NEXT_PUBLIC_DEMO_URL` | Su un deploy di marketing, fa puntare i link di accesso alla tua istanza dimostrativa, che diventano *Demo* invece di *Sign in*. |
| `CRON_SECRET` | Solo per i deploy dimostrativi. `vercel.json` programma un ripopolamento giornaliero alle 04:00 UTC così i dati condivisi della demo non vanno alla deriva; Vercel manda questo valore come bearer token e la route si rifiuta di girare quando non è impostato, quindi lasciarlo vuoto disattiva semplicemente il ripristino. La route cancella ogni utente, e `DEMO_MODE="true"` è la guardia che la tiene lontana da un database vero. |
| `KIT_SITE` | Lascialo vuoto. È riservato al deploy che vende il kit stesso: `"true"` cambia il copy della landing, i prezzi (livelli open source scritti a mano più una waitlist Pro al posto delle tue righe `Plan`), le FAQ, i link di licenza nel footer e l'invito nella dashboard, così parlano del repository invece che del tuo prodotto. Vedi sotto. |
| `WAITLIST_ENABLED` | `"true"` accende i form che raccolgono indirizzi email da soli: l'iscrizione di una riga nel footer di ogni pagina pubblica (che richiede anche un provider email) e, con `KIT_SITE`, la lista d'attesa del Pro. Spenta di default, così nessun deploy può raccogliere indirizzi prima che la sua informativa vera sia pubblicata: quella inclusa è un segnaposto. Un'iscrizione che metti tu in un articolo del blog non ne dipende. |
| `NEXT_PUBLIC_DISABLE_ANALYTICS` | `"true"` non monta Vercel Analytics. Lasciata vuota resta acceso, che è il valore utile su Vercel e quello sbagliato ovunque tu preferisca non spedire nessuna analitica. |
| `NEXT_PUBLIC_REMOVE_BRANDING` | `"true"` toglie il badge «Built with» dal footer. È gratis, non c'è niente da sbloccare. |
| `NEXT_PUBLIC_SHOW_FOOTER_WORDMARK` | `"true"` mostra il nome del tuo prodotto, grande e tenue, sotto il footer delle pagine pubbliche. Spenta di serie. |
| `NEXT_PUBLIC_GITHUB_URL` | Link al repository mostrato in navbar e footer. |
| `NEXT_PUBLIC_GITLAB_URL` | Un mirror dello stesso repository su GitLab. Aggiunge il bottone «Get it on GitLab» accanto a quello di GitHub nella pagina dei prezzi; nascosto se vuota. |
| `NEXT_PUBLIC_COOKIE_CONSENT` | `"true"` mostra un banner per il consenso ai cookie e il link *Cookie settings* nel footer. Spenta di serie, perché il kit non imposta cookie che chiedano il consenso. Vedi [Consenso ai cookie](./cookie-consent.md). |

### Due distribuzioni da un solo codice

`KIT_SITE` esiste perché openstarterkit.dev e il kit che hai clonato sono un repository solo. L'alternativa era una seconda copia del sito di marketing, e una copia si allontana: il giorno che sistemassimo qualcosa sul sito, quello smetterebbe di essere il codice che cloni.

**Accenderlo nella tua app ti dà il nostro sito, non un suo modello.** Il nostro titolo, i nostri livelli open source e la waitlist Pro al posto delle tue righe `Plan`, le FAQ sulla licenza, i link MIT nel footer, e il nostro nome e indirizzo di contatto ovunque tu non abbia impostato le variabili del marchio. Spento è lo stato che vuoi, e spento è il valore predefinito.

**Il meccanismo che ci sta sotto invece vale la pena averlo, ed è la parte che è tua.** Le sezioni che si leggono diversamente fra due distribuzioni portano entrambe le varianti sotto `$kit` e `$product` nei file dei messaggi, e il build butta via quella che non può rendere, così nessuna delle due si porta dietro il testo dell'altra. Rinomina l'interruttore, metti le tue parole sotto i marcatori, e hai un sito di marketing e un'app su due domini da un repository solo, che divergono solo dove devono. I dettagli sono in [Lingue](./i18n.md).

**Se quello che vuoi è una seconda distribuzione per mostrare il prodotto, quella è `DEMO_MODE`, non questa**: account condivisi a un clic, OAuth reale spento, un ripopolamento giornaliero, e la tua app intatta sul suo dominio.

### Consenso ai cookie

Il kit non imposta cookie che chiedano il consenso, quindi il banner parte spento. Quando aggiungi qualcosa che lo richiede, vedi [Consenso ai cookie](./cookie-consent.md).

## Marchio e tema

Nome, colori, logo e link, dal codice o dalle variabili d'ambiente: [Marchio e SEO](./branding-and-seo.md).

## SEO

Titoli, indirizzi canonici, dati strutturati, sitemap e `llms.txt` sono già collegati: [Marchio e SEO](./branding-and-seo.md#seo).
