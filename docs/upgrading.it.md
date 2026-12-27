---
title: Aggiornare
description: Prendere una versione nuova del kit senza perdere il proprio lavoro, e sapere prima quanto costa.
group: Aggiornare
group_description: Prendere una versione nuova senza perdere il tuo lavoro, e sapere prima cosa ti chiede.
translated_from: upgrading.md
source_checksum: c650cef449ef
---

# Aggiornare

Hai clonato questo kit e l'hai fatto tuo. Questa guida parla di come prendere una versione più recente senza perdere quel lavoro, e di come sapere in anticipo quanto ti costerà una certa release.

## Cosa promette un numero di versione

Le release seguono [SemVer](https://semver.org/), e qui la domanda che decide il numero riguarda deliberatamente te, non quanto lavoro c'è dentro:

> Cosa devi fare per prendere questa versione?

| Devi | Numero |
|---|---|
| `git pull`, al massimo `npm install` | **PATCH**: 1.6.**1** |
| `git pull`, `npm install`, al massimo una migrazione che gira da sola o una variabile d'ambiente **facoltativa** | **MINOR**: 1.**7**.0 |
| Metterci le mani: una variabile obbligatoria, una migrazione da valutare sui tuoi dati, un file spostato, un runtime da alzare, una funzione rimossa | **MAJOR**: **2**.0.0 |

Una release può costare due settimane di lavoro ed essere una MINOR. Rinominare una variabile d'ambiente costa dieci minuti ed è una MAJOR. Il numero descrive il tuo lato dello scambio.

## Prendere una versione più recente

Aggiungi il kit come secondo remote, una volta sola:

```bash
git remote add upstream https://github.com/openstarterkit/nextjs-saas-starter-kit.git
git fetch upstream
```

Poi, per ogni release che vuoi:

```bash
git fetch upstream --tags
git merge v1.7.0        # oppure: git rebase v1.7.0
npm install
npm run check:deploy    # dalla 2.3.0: cosa manca al tuo database
npx prisma migrate deploy
```

I conflitti nascono dove hai modificato le stesse righe toccate dalla release. È il costo onesto di possedere il codice, ed è più piccolo di quanto sembri se il tuo lavoro vive dove il kit se lo aspetta: le tue rotte sotto `src/app`, i tuoi componenti in cartelle proprie, i tuoi testi in `src/locales`. I file che vanno in conflitto più spesso sono quelli che tutti modificano: `src/config/site.ts`, i file dei messaggi, `prisma/schema.prisma`.

Ogni versione qui sotto elenca, uno per riga, i file dove un merge può andare in conflitto: cerca i tuoi e salta il resto. Un file che non hai mai modificato prende la versione nuova da solo.

Prima di una MAJOR leggi il [CHANGELOG](https://github.com/openstarterkit/nextjs-saas-starter-kit/blob/main/CHANGELOG.md). Dice cosa si è spostato.

## Prima di aggiornare qualsiasi cosa

Committa o metti da parte il tuo lavoro, così il diff che rivedi è la release e nient'altro. Poi, dopo il merge:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Quattro comandi, in quest'ordine, perché falliscono dal più economico al più costoso. Un errore di tipo trovato in due secondi è un errore di tipo per cui non hai aspettato quattro minuti di build.

## Le versioni che chiedono più di un merge

Quasi tutte le versioni sono `git pull` e `npm install`. Queste sono quelle da leggere prima di prenderle:

| Versione | Perché |
|---|---|
| [2.8.2](#282-correzioni-di-sicurezza-di-nextjs-e-avvisi-allavvio-per-indirizzi-locali-e-chiavi-stripe-di-test) | Correzioni di sicurezza di Next.js: aggiorna presto |
| [2.3.7](./upgrading-2-3.md) | Correzioni di sicurezza di Next.js, per ogni app con una Server Action |
| [2.3.4](./upgrading-2-3.md) | Una correzione di sicurezza del magic link, se offri anche Google o GitHub |
| [2.3.3](./upgrading-2-3.md) | Da leggere se `.env` e `.env.local` puntano a due database diversi |
| [2.3.0](./upgrading-2-3.md) | Una migrazione che non ti chiede niente |
| [2.2.0](./upgrading-2-2.md) | Una migrazione che non ti chiede niente, per la verifica in due passaggi |
| [2.1.0](./upgrading-2-1.md) | Una migrazione sulla tabella account, se sei su una versione dalla 2.0.0 alla 2.0.3 |
| [2.0](./upgrading-2-0.md) | Una MAJOR: cambia la libreria di autenticazione e vengono scollegati tutti |

## 2.10.0: la ricerca, le guide divise per argomento e una pagina per ogni versione

Una MINOR: `git pull`, `npm install`. Niente da migrare, nessuna variabile d'ambiente nuova.

**Se hai modificato le guide in `docs/`**, il merge andrà in conflitto lì, perché le loro sezioni si sono spostate su pagine proprie. Tieni la tua versione delle guide che hai modificato; le pagine nuove arrivano accanto e puoi cancellare quelle che ripetono le tue. Se hai cancellato `docs/`, cancellala di nuovo: il tuo sito non la legge, serve `content/docs/`.

**Se scrivi un tuo changelog** in `content/changelog.md`, ogni versione ora ha una pagina, che prende il titolo dalla frase in grassetto con cui si apre la voce. Una voce senza quella frase ha per titolo il numero di versione. I vecchi link come `/changelog#v1-2-0` aprono l'elenco dall'inizio, quando quella versione non è più fra le prime dieci.

**Se hai aggiunto una lingua**, traduci il blocco nuovo `search` di `src/locales/en.json`. Finché non lo fai, la ricerca parla inglese.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/[locale]/(public)/docs/page.tsx` e `layout.tsx` (la panoramica dei docs): si sono spostati in `src/app/[locale]/(docs)/docs/`, dove un solo layout serve la panoramica e le guide. `(docs)/docs/[slug]/layout.tsx` non c'è più: porta in quel layout quello che ci avevi aggiunto. Gli indirizzi non cambiano.
- `src/app/[locale]/(docs)/layout.tsx` (la struttura dei docs): il footer è `DocsFooter`, di una riga. Per quello completo, rimetti `Footer`.
- `src/app/[locale]/(docs)/docs/[slug]/page.tsx` (la pagina di una guida): i link alla precedente e alla successiva, e l'indirizzo Markdown nei metadati.
- `src/app/[locale]/(public)/changelog/page.tsx` (il changelog): l'elenco ora è in `src/components/changelog/`.
- `src/app/[locale]/(public)/blog/[slug]/page.tsx` (l'articolo del blog): un plugin Markdown in più, `src/lib/remark-whole-code.ts`.
- `src/components/docs/` (il menu e l'indice dei docs): i gruppi nel menu, e sopra il campo di ricerca.
- `src/components/landing/navbar.tsx` (la tua barra di navigazione): una riga, `<SiteSearch />`. Senza, Ctrl+K e i campi di ricerca non fanno niente.
- `src/proxy.ts` (le tue rotte): `/search-index` nell'elenco degli indirizzi senza lingua, e la regola per le guide in Markdown.
- `src/i18n/scopes.ts` (i tuoi namespace): `search` nell'area pubblica.
- `src/lib/docs.ts`, `src/lib/changelog.ts` e `src/app/sitemap.ts` (come si leggono e si elencano le pagine): i gruppi, le pagine delle versioni e le loro date.
- `src/app/llms.txt/route.ts` (la descrizione del tuo sito): le guide rimandano al loro Markdown.
- `src/app/globals.css` (i tuoi stili): la classe `scrollbar-quiet`.
- `src/locales/en.json` e `src/locales/it.json` (i tuoi testi): stringhe nuove per i docs, il changelog e la ricerca.
- `README.md` (il tuo testo): tieni il tuo.

## 2.9.0: comandi brevi per tipi e database, e la versione di dicembre dell'API di Stripe

Una MINOR: `git pull`, `npm install`. Niente da migrare, nessuna variabile d'ambiente nuova.

**Se incassi con Stripe**, la versione dell'API ora è `2026-12-16.endive`. L'endpoint webhook che hai già continua a funzionare. Stripe non permette di cambiare la versione di un endpoint che esiste già: per allineare il tuo, vedi [Webhook di Stripe](./stripe-webhooks.md#la-versione-dellapi-dellendpoint). Fra le due versioni Stripe ha solo aggiunto cose nuove, e niente di quello che il kit usa è cambiato.

**Se lanci i test end-to-end**, installa una volta il browser nuovo di Playwright: `npx playwright install chromium`.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `package.json` (i tuoi script): quattro nuovi, `typecheck`, `db:migrate`, `db:generate` e `db:studio`. Se hai già uno script con uno di questi nomi, tieni il tuo.
- `src/lib/stripe.ts` (il tuo client Stripe): solo la riga di `apiVersion`. Prendi quella nuova, o con Stripe 23.4 il controllo dei tipi fallisce.
- `README.md` e `AGENTS.md` (i tuoi testi): tieni i tuoi.

## 2.8.2: correzioni di sicurezza di Next.js, e avvisi all'avvio per indirizzi locali e chiavi Stripe di test

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. **Aggiorna presto**: porta Next.js 16.5.3, con le correzioni di sicurezza del 15 dicembre.

**Se nei log di produzione compare una riga `[env]`**, leggila: o `NEXT_PUBLIC_APP_URL` manca o è locale, o il sito pubblicato usa una chiave Stripe di test. Su un sito di staging la seconda è prevista.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/lib/env.ts` (le tue variabili nello schema): `validateEnv()` ora finisce stampando gli avvisi di `envWarnings()`. Tieni le tue variabili e prendi le righe nuove in fondo.

## 2.8.1: il badge OpenSSF Scorecard nel README

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `README.md` (il tuo README): un badge in più nella prima riga. Tieni il tuo, e togli il nostro se vuoi.

## 2.8.0: una scansione dei segreti in CI, e ogni pagina porta solo i suoi testi

Una MINOR: `git pull`, `npm install`. Niente da migrare, nessuna variabile d'ambiente nuova.

**Se incassi con Stripe**, la versione dell'API ora è `2026-11-18.endive`. L'endpoint webhook che hai già continua a funzionare. Stripe non permette di cambiare la versione di un endpoint che esiste già: per allineare il tuo, vedi [Webhook di Stripe](./stripe-webhooks.md#la-versione-dellapi-dellendpoint). I cambiamenti tra le due versioni non toccano quello che il kit usa.

**Se la tua repository è pubblica e hai la configurazione predefinita di CodeQL accesa**, spegnila in Settings, Code security, dopo che il nuovo workflow è girato: GitHub accetta i risultati di uno solo dei due.

**Se hai aggiunto un componente client che legge un namespace tutto suo**, dopo il merge `npm test` te lo indica: aggiungi il namespace alla sua area in `src/i18n/scopes.ts`. Finché non lo fai, la pagina mostra la chiave al posto del testo.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/layout.tsx`, `src/app/[locale]/layout.tsx`, `src/app/(dashboard)/layout.tsx` e `src/app/(admin)/layout.tsx` (i provider): ognuno passa i messaggi della sua area, e i layout di dashboard e admin avvolgono il loro albero in un provider proprio. Tieni il tuo markup lì dentro.
- `src/app/sitemap.ts` (le tue pagine): le pagine del kit hanno un `lastModified`; le tue restano come sono.
- `src/app/globals.css` (i tuoi stili): una classe `scrollbar-quiet` prima del blocco sul movimento ridotto.
- `src/components/dashboard/sidebar-nav.tsx` (le tue voci): una classe in più sul `nav`.
- `src/lib/stripe.ts` (la versione dell'API): tieni la tua solo se l'avevi fissata di proposito.
- `.github/workflows/ci.yml` (la tua CI): un job in più, *Secret scan*.
- `.gitignore` e `AGENTS.md`: qualche riga in fondo.
- `package.json` e `package-lock.json` (dipendenze che hai cambiato): tieni le tue, prendi le versioni nuove, poi lancia `npm install`.

## 2.7.2: il menu del telefono mostra i testi dopo aver ridotto la sidebar

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/globals.css` (la variante `sidebar-collapsed`): lo stato ridotto salvato vale da 640px di larghezza.
- `src/components/landing/hero.tsx` (gli import dell'hero): `ArrowRight` non è più importato.

## 2.7.1: la sidebar sul telefono, e una conferma prima di ciò che non si annulla

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/components/dashboard/mobile-nav.tsx` (voci che hai aggiunto al menu del telefono): è stato tolto. Sotto i 640px il menu a tutto schermo mostra la sidebar stessa, quindi aggiungi le tue voci solo in `sidebar-nav.tsx` ed elimina il file nel merge.
- `src/app/(dashboard)/layout.tsx` e `src/app/(admin)/layout.tsx` (l'intestazione e la sidebar): il menu del telefono è `MobileSidebar`, con la riga dell'account in fondo; l'avatar in alto a destra non c'è più, e la soglia è `sm` invece di `md`.
- `src/app/globals.css` (la variante `sidebar-collapsed`): vale anche da 640 a 700px di larghezza.
- `src/components/dashboard/sidebar-nav.tsx`, `sidebar-collapse-toggle.tsx` e `header-breadcrumbs.tsx` (la sidebar e l'intestazione): l'interruttore per chiuderla compare da 700px, le breadcrumb da 640px.
- `src/components/ui/dropdown-menu.tsx` (l'aspetto dei menu): un'altezza massima, oltre la quale il menu scorre.
- `src/app/actions/auth.ts` (l'accesso con password): un limite di tentativi prima del controllo della password.
- `src/app/(dashboard)/dashboard/projects/[id]/page.tsx` (la pagina del progetto): Delete apre una conferma, `src/components/dashboard/delete-project.tsx`.
- `src/components/admin/promote-user-button.tsx` e `src/app/(admin)/admin/users/page.tsx` (rendere admin un utente): una conferma che nomina l'indirizzo.
- `src/app/(dashboard)/dashboard/page.tsx`, `src/components/dashboard/get-started-checklist.tsx`, `src/components/blog/blog-index.tsx` e la pagina dei contatti (colori e link): testo più scuro sulle card della dashboard, link sottolineati.
- `src/lib/metadata.ts` e la pagina dell'articolo del blog (immagini di condivisione): il loro indirizzo porta la versione.
- `src/app/[locale]/(docs)/docs/[slug]/page.tsx` (la pagina dei docs): un plugin Markdown in più, `src/lib/remark-collapsible.ts`.
- `src/components/landing/footer-signup.tsx` e `hero.tsx` (la landing): il pulsante Join del footer è a contorno, e il primo pulsante dell'hero punta in giù.
- `src/locales/en.json` (i tuoi testi): chiavi nuove per le due conferme e per il menu del telefono; tieni le tue e aggiungile.
- `.github/workflows/ci.yml` (la tua CI): le azioni sono fissate a un commit.

## 2.7.0: un nuovo simbolo di OpenStarterKit, e un link alla tua community

Una MINOR: `git pull`, `npm install`. Niente da migrare. `NEXT_PUBLIC_DISCORD_URL` è facoltativa: se non la imposti non cambia nulla.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/components/powered-by.tsx` (il badge *Built with*): il suo simbolo ora è `MarkGlyph` da `src/components/logo.tsx`.
- `src/components/docs/star-on-github.tsx` (il pulsante in fondo ai docs): ora è un semplice contorno.
- I due layout dei docs (la riga d'aiuto in fondo): si è spostata in `src/components/docs/docs-help.tsx`.
- `src/components/logo.tsx` e `src/app/icon.tsx` (il tuo logo): non cambiano, a meno che tu non abbia toccato le stesse righe, dove è disegnato il simbolo del kit.

## 2.6.1: niente hreflang verso pagine non tradotte, anteprime senza rimando

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/i18n/routing.ts` (il routing): un'opzione nuova, `alternateLinks: false`.
- `src/proxy.ts` (i percorsi senza lingua): `/og` si aggiunge all'elenco.
- `src/app/[locale]/(public)/blog/[slug]/page.tsx` (i metadati dell'articolo): Open Graph e Twitter ora nominano la loro immagine.
- `src/app/[locale]/(public)/blog/[slug]/opengraph-image.tsx` (l'immagine dell'articolo, se l'avevi ridisegnata): si è spostata in `src/app/og/blog/[slug]/route.tsx`; riporta lì le tue modifiche.
- Un tuo `opengraph-image` dentro `src/app/[locale]/`: riceve lo stesso indirizzo con `/en/` e un rimando; spostalo allo stesso modo se lo vuoi servito direttamente.

## 2.6.0: un banner dei cookie da accendere, e un mirror su GitLab

Una MINOR: `git pull`, `npm install`. Niente da migrare. Le due variabili nuove sono facoltative: lascia vuote `NEXT_PUBLIC_COOKIE_CONSENT` e `NEXT_PUBLIC_GITLAB_URL` e non cambia niente.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/layout.tsx` (il layout principale): il banner sta dentro il provider delle lingue.
- `src/components/landing/footer.tsx` (il footer): *Cookie settings* si aggiunge ai link legali.
- `src/components/landing/hero.tsx`, `navbar.tsx` e `mobile-menu.tsx` (i link alle demo): usano `newTab()` da `src/lib/new-tab.ts`.
- `src/components/landing/pricing.tsx` e `src/config/site.ts` (il piano Free o i link): il bottone GitLab e `links.gitlab`.
- `src/app/[locale]/(public)/cookies/page.tsx` (la cookie policy): la sezione 3 segue l'interruttore.
- `src/locales/en.json`: le chiavi nuove `consent`, `footer.cookieSettings` e `getOnGitlab`.
- `package.json` e `package-lock.json`: un override di `minimatch` e aggiornamenti minori. Tieni le tue modifiche, prendi le righe nuove, poi `npm install`.

## 2.5.3: Better Auth 1.7.18, e le regole del kit valgono da qualunque parte arrivi la richiesta

Una PATCH: `git pull`, `npm install`. Niente da migrare. Se attivi su Stripe un metodo di pagamento differito, aggiungi `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed` al tuo endpoint webhook, vedi [Webhook di Stripe](./stripe-webhooks.md#eventi-del-webhook).

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/auth.ts` (la configurazione dell'autenticazione): `sendMagicLink` ha due controlli in più, e ci sono i blocchi nuovi `hooks`, `databaseHooks.session` e `databaseHooks.user.update`.
- `src/lib/email.ts` (i template): le quattro interpolazioni `{ name: ... }` ora passano da `escapeHtml`.
- `src/app/actions/profile.ts` e lo schema della registrazione in `src/app/actions/auth.ts` (le regole sul nome): tutti e due ora rifiutano un indirizzo web, con la regola in `src/lib/display-name.ts`.
- `src/app/api/webhooks/stripe/route.ts` (il webhook): due eventi nuovi e un controllo sul pagamento in cima al ramo una tantum.
- `src/app/api/newsletter/route.ts` e `src/app/api/admin/newsletter-export/route.ts` (la newsletter): il formato di `source` e la funzione per le celle in `src/lib/csv.ts`.
- `package.json` e `package-lock.json` (Better Auth e Next.js): tieni le tue modifiche, prendi le versioni nuove, poi `npm install`.

Se i tuoi form mandano alla newsletter un `source` con maiuscole o spazi, ora viene salvato con il valore predefinito: usa lettere minuscole, cifre, `:`, `_` e `-`.

## 2.5.2: una demo pubblica non mostra più ai visitatori l'IP degli altri

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. Cambia solo il comportamento dei deployment con `DEMO_MODE` acceso.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/components/settings/active-sessions.tsx` (la scheda delle sessioni): la parte della demo sta intorno alla lista e ai due form.
- `src/app/(auth)/login/page.tsx` (i pulsanti della demo): li segue una riga.

Tieni le tue modifiche e prendi le parti della demo.

## 2.5.1: gli script del seed tornano a funzionare

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `package.json` (i suoi script o le dipendenze): `db:seed` e `db:seed:demo` ora cominciano con `node --env-file-if-exists=.env --env-file-if-exists=.env.local -r ts-node/register`, e `dotenv-cli` non è più una dipendenza. Tieni le tue modifiche, prendi queste due righe, poi `npm install`.

Se un tuo script chiama `dotenv -e`, ha smesso di funzionare con la 2.3.3 per la stessa ragione: dagli lo stesso inizio.

## 2.5.0: gli utenti e la lista d'attesa dell'admin su pagine loro, il menu dell'account in fondo alla barra laterale

Una MINOR: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/components/dashboard/user-menu.tsx` (il menu dell'account): la variante `inHeader` della 2.4.0 non c'è più, il pulsante è l'avatar col nome e il menu si apre verso l'alto, con l'email e il piano in testa, e *Upgrade plan* sul piano gratuito.
- `src/app/(dashboard)/layout.tsx` e `src/app/(admin)/layout.tsx` (l'intestazione o la barra laterale): il menu è passato dall'intestazione al fondo della barra laterale, e sul telefono resta in alto a destra.
- `src/components/landing/navbar.tsx` (la barra delle pagine pubbliche): chi ha fatto l'accesso trova il menu dell'account accanto al pulsante Dashboard.
- `src/components/theme-toggle.tsx` (il cambio di tema): ora condivide la scelta con quello del menu.
- `src/components/navigation-overlay.tsx` e `src/app/globals.css` (il caricamento delle pagine, o animazioni che hai aggiunto): la barra di caricamento e due animazioni sono nuove, in fondo ai keyframe.
- `src/app/[locale]/(public)/changelog/page.tsx` (la pagina del changelog).
- `src/lib/email.ts` e `src/app/api/newsletter/route.ts` (l'iscrizione alla newsletter).
- `package.json` (l'override): tieni le tue modifiche, aggiungilo, poi `npm install`.
- `src/app/(admin)/admin/page.tsx` (la panoramica dell'admin): la tabella degli utenti è passata nel nuovo `src/app/(admin)/admin/users/page.tsx`, e l'avatar e la data in `src/components/admin/user-parts.tsx`; porta con lei le tue modifiche alla tabella. La tabella della lista d'attesa si è spostata allo stesso modo, in `src/app/(admin)/admin/waitlist/page.tsx`.
- `src/components/dashboard/sidebar-nav.tsx` e `mobile-nav.tsx` (voci che hai aggiunto): l'admin ha Users e Waitlist, e l'Overview ha lo scudo.
- `src/components/settings/route-modal.tsx`, `settings-view.tsx` e `active-sessions.tsx` (Settings): la modale ha la barra fissa del titolo e le sessioni sono cinque.
- `src/components/ui/pagination.tsx` (la paginazione del blog): oltre sette pagine ora raccoglie quelle di mezzo.

`GEMINI.md` è nuovo e non può andare in conflitto.

## 2.4.0: briciole di pane nell'intestazione, il menu dell'account in alto a destra

Una MINOR: `git pull`, `npm install`. Niente da migrare. `NEXT_PUBLIC_SHOW_FOOTER_WORDMARK` è nuova e facoltativa: impostala a `"true"` per mostrare il nome del tuo prodotto sotto il footer, lasciala vuota e le tue pagine restano come prima.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/(dashboard)/layout.tsx` e `src/app/(admin)/layout.tsx` (l'intestazione o la barra laterale): l'intestazione ora contiene le briciole di pane a sinistra e il menu dell'account a destra, e la barra laterale finisce con la navigazione. Tieni le tue aggiunte, prendi la struttura nuova. Se hai aggiunto pagine con un segmento loro, dagli un'etichetta in `labels` lì, altrimenti la sua briciola resta fuori.
- `src/components/dashboard/sidebar-nav.tsx` e `mobile-nav.tsx` (voci che hai aggiunto): l'Admin Panel è uscito dall'elenco ed è sceso in fondo, accanto a un link Developer docs acceso da `showDevDocsLink`.
- `src/components/dashboard/user-menu.tsx`: una variante nuova, `inHeader`.
- `src/components/landing/footer.tsx` (il tuo footer): cambia in due punti, il link Pricing e la scritta del marchio in fondo.
- `src/app/(auth)/login/page.tsx` e `src/auth.ts` (un provider di accesso che hai aggiunto): i provider ora vengono da `src/lib/oauth-providers.ts`, quindi aggiungi lì il tuo e compare solo quando le sue chiavi sono impostate.

## 2.3 e precedenti

- [Aggiornare alla 2.3](./upgrading-2-3.md): pagamenti più completi, il tuo provider email, il controllo prima di ogni migrazione
- [Aggiornare alla 2.2](./upgrading-2-2.md): la verifica in due passaggi
- [Aggiornare alla 2.1](./upgrading-2-1.md): la tabella account
- [Aggiornare alla 2.0](./upgrading-2-0.md): da Auth.js a Better Auth
