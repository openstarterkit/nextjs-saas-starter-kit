---
title: Aggiornare
description: Prendere una versione nuova del kit senza perdere il proprio lavoro, e sapere prima quanto costa.
translated_from: upgrading.md
source_checksum: a6965df124bb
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

## 2.9.0: comandi brevi per tipi e database, e la versione di dicembre dell'API di Stripe

Una MINOR: `git pull`, `npm install`. Niente da migrare, nessuna variabile d'ambiente nuova.

**Se incassi con Stripe**, la versione dell'API ora è `2026-12-16.endive`. Nel pannello di Stripe porta il tuo endpoint webhook alla stessa versione, poi manda un evento di prova con `stripe trigger checkout.session.completed`. Fra le due versioni Stripe ha solo aggiunto cose nuove, e niente di quello che il kit usa è cambiato.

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

**Se incassi con Stripe**, la versione dell'API ora è `2026-11-18.endive`. Nel pannello di Stripe porta il tuo endpoint webhook alla stessa versione, poi manda un evento di prova con `stripe trigger checkout.session.completed`. I cambiamenti tra le due versioni non toccano quello che il kit usa.

**Se la tua repository è pubblica e hai la configurazione predefinita di CodeQL accesa**, spegnila in Settings, Code security, dopo che il nuovo workflow è girato: GitHub accetta i risultati di uno solo dei due.

**Se hai aggiunto un componente client che legge un namespace tutto suo**, dopo il merge `npm test` te lo indica: aggiungi il namespace alla sua area in `src/i18n/scopes.ts`. Finché non lo fai, la pagina mostra la chiave al posto del testo.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/app/layout.tsx`, `src/app/[locale]/layout.tsx`, `src/app/(dashboard)/layout.tsx` e `src/app/(admin)/layout.tsx` (i provider): ognuno passa i messaggi della sua area, e i layout di dashboard e admin avvolgono il loro albero in un provider proprio. Tieni il tuo markup lì dentro.
- `src/app/sitemap.ts` (le tue pagine): le pagine del kit hanno un `lastModified`; le tue restano come sono.
- `src/app/globals.css` (i tuoi stili): una classe `scrollbar-quiet` prima del blocco sul movimento ridotto.
- `src/components/dashboard/sidebar-nav.tsx` (le tue voci): una classe in più sul `nav`.
- `src/lib/stripe.ts` (la versione dell'API): tieni la tua solo se l'avevi fissata di proposito, e allinea l'endpoint a quella.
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

Una PATCH: `git pull`, `npm install`. Niente da migrare. Se attivi su Stripe un metodo di pagamento differito, aggiungi `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed` al tuo endpoint webhook, vedi [Billing](./billing.md).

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

## 2.3.7: Next.js 16.4.2 per gli avvisi di sicurezza del 14 ottobre

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. **Prendila subito** se la tua app ha una Server Action, come il kit: Next.js 16.4.1 ha corretto un blocco del server (denial of service) che colpisce ogni app con App Router che ne abbia una, e la 16.4.2 contiene quella correzione.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `package.json` e `package-lock.json` (dipendenze che hai cambiato tu): tieni le tue, prendi le versioni nuove, poi `npm install`.
- `src/components/navigation-overlay.tsx` (il loader delle pagine): cambia di poche righe.

## 2.3.6: il proxy legge la sessione solo dove serve

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/proxy.ts` (le liste dei percorsi): si calcolano prima, e `getSession` parte solo se una di loro corrisponde. Se hai aggiunto prefissi a `PROTECTED_ROUTES`, `ADMIN_ROUTES` o `AUTH_ROUTES` tienili, e tieni ogni tua area privata in `PROTECTED_ROUTES`. Il matcher in fondo ora salta anche `.mp4` e `.webm`.
- `src/components/landing/navbar.tsx`, `nav-links.tsx` e `mobile-menu.tsx` (i tuoi link): il punto di rottura è passato da `md` a `xl`. Tieni i tuoi link, prendi le classi nuove.
- `src/lib/email.ts` (la newsletter): `syncNewsletterContact` aggiorna prima di creare, ed è nuova `isNewsletterContactUnsubscribed`.
- `src/app/api/newsletter/route.ts`: un ramo in più.

**Se incassi con Stripe**, confronta nel pannello di Stripe la versione dell'API del tuo endpoint webhook con `apiVersion` in `src/lib/stripe.ts` (`2026-08-26.dahlia`): devono coincidere, vedi [Deployment](./deployment.md). Poi manda un evento di prova con `stripe trigger checkout.session.completed`.

## 2.3.5: il tuo provider di email, e un solo caricamento per l'app

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da configurare. Resend resta il default.

Ogni email ora passa da `sendEmail()` in `src/lib/email-transport.ts`, e ogni controllo *le email sono attive?* da `emailEnabled()`. Per usare un altro provider riscrivi quelle due funzioni: [Email](./email.md) ha gli esempi.

**Dove un merge potrebbe andare in conflitto, se hai modificato questi file**

- `src/lib/email.ts`: le tue modifiche stanno accanto a chiamate che ora sono `sendEmail({ kind, to, subject, html })`. Tieni i tuoi contenuti, prendi la chiamata nuova.
- `src/app/(dashboard)/layout.tsx` o `src/app/(admin)/layout.tsx` (la barra laterale): il menu account è passato dal fondo alla cima.
- I file `loading.tsx`: ora mostrano `RouteLoading` da `src/components/navigation-overlay.tsx`. Uno scheletro tuo può restare, ma il caricamento compare anche sui link verso la dashboard, quindi forse vorrai toglierlo.
- `src/components/blog/code-block.tsx`: mostra sempre la sua intestazione.
- `src/components/landing/hero.tsx` e `footer.tsx`: tieni i tuoi testi e prendi il markup nuovo.
- `src/app/globals.css`: sono cambiati la variante `dark`, il selettore `:root, .light` e una regola per il cursore a manina; i tuoi token restano come sono.

Il footer ha in più un'iscrizione di una riga, spenta finché non imposti `WAITLIST_ENABLED="true"` (quando la tua informativa vera è pubblicata) e solo con un provider email configurato. Finché non la accendi non compare niente. Per toglierla del tutto cancella la sua riga in `src/components/landing/footer.tsx`.

## 2.3.4: un aggiornamento di sicurezza per il magic link

Una PATCH: `git pull`, `npm install`. Niente da migrare.

**Aggiorna subito se `RESEND_API_KEY` è impostata e l'accesso con Google o GitHub ha le credenziali.** Better Auth 1.7.7 corregge [GHSA-965c-763c-88jm](https://github.com/better-auth/better-auth/security/advisories/GHSA-965c-763c-88jm), dove lo state di un accesso OAuth veniva accettato come token di un magic link. I magic link inviati prima dell'aggiornamento, e gli accessi OAuth in corso in quel momento, non si completano: chiedi un link nuovo o ricomincia.

I token del magic link ora sono salvati cifrati. Se la tua configurazione imposta `verification.storeIdentifier` a `"hashed"`, leggi l'avviso prima di contarci.

## 2.3.3: i comandi di Prisma leggono `.env.local`, come l'app

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

`npx prisma migrate deploy`, `npx prisma db seed` e `npx prisma studio` ora leggono prima `.env.local` e poi `.env`, lo stesso ordine che Next.js usava già. Finora leggevano solo `.env`, quindi chi seguiva la guida e metteva `DATABASE_URL` in `.env.local` si fermava su *«The datasource.url property is required in your Prisma config file»*.

**Leggi qui se tieni due database diversi nei due file.** I comandi di Prisma agivano su quello di `.env`; dalla 2.3.3 agiscono su quello di `.env.local`, cioè lo stesso che apre l'app. Una variabile impostata nella shell vince ancora su tutti e due i file, quindi `DATABASE_URL="...diretta..." npx prisma migrate deploy` di [Deployment](./deployment.md) non cambia.

Un seed che fallisce ora esce con un errore invece che con codice 0, così uno script che lo lancia si ferma invece di proseguire su un database vuoto.

## 2.3.2: le email rifiutate finiscono nei log, e il modulo contatti dice la verità

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

Un messaggio che Resend rifiuta (dominio mittente non verificato, quota esaurita, destinatario soppresso) ora compare nei log come `[email] <tipo> rejected by Resend`. Finora in produzione non lasciava traccia. Il modulo contatti avvisa il visitatore; i flussi di accesso e di iscrizione rispondono come prima, così non rivelano niente su chi ha un account.

Se hai aggiunto codice tuo che spedisce email accanto a `src/lib/email.ts`, fai passare la chiamata a Resend da `deliver()` di `src/lib/email-delivery.ts` allo stesso modo, altrimenti resta muta come prima. Le funzioni di invio del kit ora restituiscono `true` o `false` invece della risposta di Resend.

## 2.3.1: check:deploy arriva in fondo anche su un database precedente alla 2.0

Una PATCH: `git pull`, `npm install`. Niente da migrare, niente da decidere.

Prendila prima della migrazione 2.0, se sei ancora sulla 1.x. Su un database la cui tabella account è ancora quella di Auth.js, `npm run check:deploy` si fermava con `column "providerId" does not exist` e codice di uscita 2, una riga prima dei conteggi. Ora dice quale forma ha trovato e stampa i conteggi di utenti, account e sessioni, che sono i numeri da confrontare dopo che la migrazione 2.0 ha spostato le password dentro la tabella account.

## 2.3.0: pagamenti più completi, e un controllo prima di ogni migrazione

Una MINOR. È anche la release che aggiunge `npm run check:deploy`, quindi da qui in poi l'ordine è merge, install, controllo, migrazione:

```bash
git fetch upstream --tags
git merge v2.3.0
npm install
npm run check:deploy
npx prisma migrate deploy
npm run check:deploy
```

Il primo `check:deploy` nomina la migrazione che questa release aggiunge, `20260915104106_trials`, e qualunque migrazione più vecchia che al tuo database manca ancora. Il secondo deve dire *Ready*. Per controllare la produzione, imposta la sua stringa di connessione nella shell per quel solo comando: vince sui file env, e la prima riga dell'output dice quale database sta guardando. Usa la connessione diretta, non quella pooled.

La migrazione aggiunge `Plan.trialDays` e `Subscription.trialEndsAt`, entrambe nullabili, quindi gira su un database popolato senza chiederti niente. I piani esistenti non offrono prove finché non imposti la colonna, e gli abbonamenti esistenti non hanno una fine prova. Non c'è nessuna nuova variabile d'ambiente obbligatoria.

### Cosa cambia senza che tu faccia niente

- L'email di conferma dell'abbonamento, quando un abbonamento parte con una prova, dice quando arriva il primo addebito invece di annunciare un abbonamento attivo
- La tabella delle fatture mostra i totali nella valuta di ogni fattura, un link al PDF, e gli stati come etichette
- Due colori del tema chiaro sono più scuri, il rosso distruttivo e il testo attenuato, e il badge di successo è di una tonalità più profonda: tutti e tre superano il contrasto AA anche sulle superfici tinte. Se hai impostato valori tuoi per `--destructive` o `--muted-foreground` in `src/app/globals.css`, controllali sulle superfici tinte oltre che sul bianco
- `scripts/verify-auth-migration.mjs` non c'è più: `npm run check:deploy` fa i suoi controlli insieme agli altri
- La versione dell'API di Stripe è `2026-08-26.dahlia`. Se avevi fissato la precedente di proposito, la riga è in `src/lib/stripe.ts`

### Cosa puoi accendere

- **Prove gratuite**: imposta `trialDays` su un piano. Se rilanci il seed, il piano Pro mensile di esempio prende 14 giorni
- **Codici promozionali**: `STRIPE_ALLOW_PROMOTION_CODES="true"`
- **Stripe Tax**: `STRIPE_AUTOMATIC_TAX="true"`, dopo aver attivato Stripe Tax nel pannello Stripe. Leggi prima [Pagamenti](./billing.md): con Tax non attivo il checkout continua a funzionare e non applica nessuna tassa

### Se hai personalizzato il checkout o i pacchetti di Better Auth

La rotta del checkout costruisce i parametri di Stripe in un solo punto, e prove, codici promozionali e tasse sono tre rami lì dentro: uniscili ai tuoi se l'hai sostituita. E aggiorna `better-auth` e `@better-auth/prisma-adapter` insieme: spostati uno alla volta, npm può lasciare nell'albero due copie di `@better-auth/core` con il build ancora verde. `npm ls @better-auth/core` deve stampare una sola versione.

## 2.2.0: autenticazione a due fattori, e niente da decidere

Questa è una MINOR, e il numero è tutto il riassunto:

```bash
git fetch upstream --tags
git merge v2.2.0
npm install
npx prisma migrate deploy
```

La migrazione aggiunge una tabella `TwoFactor` e una colonna `User.twoFactorEnabled` con un default. Sono entrambe additive, quindi gira su un database popolato senza chiederti niente, e non c'è nessuna nuova variabile d'ambiente obbligatoria.

### Tre cambi di comportamento da leggere prima del merge

Riguardano gli account che attivano la funzione, quindi finché nessuno la attiva non cambia niente per nessuno. Sono elencati qui perché ognuno è una decisione che nel tuo prodotto puoi voler rivedere invece che ereditare in silenzio.

**Agli account con 2FA non viene più inviato il magic link.** Il link apre una sessione direttamente, quindi per un account con un secondo fattore sarebbe un modo per aggirare proprio la cosa che il suo proprietario ha acceso. La risposta è identica a quella normale, così il form non può essere usato per chiedere se un indirizzo ha un account o se quell'account ha il 2FA. Nessuno resta chiuso fuori: per attivare il 2FA serve già una password.

**Il collegamento automatico degli account è rifiutato per gli account con 2FA.** Un provider che verifica un indirizzo email normalmente si aggancia all'account che ce l'ha già. Per un account protetto da password e TOTP questo permetterebbe a chi controlla un account Google con lo stesso indirizzo di entrare senza password e senza codice. Collegare un provider da Impostazioni continua a funzionare, perché quella richiesta porta con sé la tua sessione. La regola sta in quattro booleani in `src/lib/account-linking.ts`, se vuoi leggerla o cambiarla.

**Agli accessi OAuth non viene chiesto un codice in più**, perché un secondo fattore dalla parte del provider è compito del provider. Se il tuo prodotto lo richiede comunque, è quella la decisione da cambiare, e [Autenticazione](./authentication.md) ha la tabella di cosa chiede ogni via d'accesso.

### Una conseguenza operativa

I segreti TOTP e i codici di backup sono conservati cifrati con `AUTH_SECRET`. **Ruotare quella variabile li rende illeggibili**, il che significa che ogni utente che aveva la funzione attiva deve riconfigurare la sua app authenticator. Era già vero per altre cose che quella variabile protegge; con il 2FA acceso è quella da sapere prima di ruotarla.

Se sia il telefono sia i codici di backup sono persi non c'è un modo automatico per rientrare, ed è voluto. Un amministratore azzera il secondo fattore con due istruzioni SQL, che stanno in [Autenticazione](./authentication.md).

### Se hai personalizzato il flusso di accesso

Il kit fa l'accesso con una server action invece che con l'SDK client. Con il 2FA attivo `signInEmail` non crea la sessione: risponde `twoFactorRedirect`, e un chiamante che lo ignora porta l'utente sul dashboard senza sessione e senza errore. Se hai scritto la tua action di accesso appoggiandoti a `@/lib/auth`, è quella la riga da aggiungere. In `src/app/actions/auth.ts` si vede com'è fatta.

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

## 2.0.2: riparare l'issuer degli account OAuth

**Leggi questa sezione se hai migrato alla 2.0 e i tuoi utenti accedono con
Google, Apple, Facebook o LINE.** Se usi solo GitHub, una password o il magic
link, non ti riguarda e la migration di questa release non trova niente da fare.

### Cosa c'era di sbagliato

La migration della 2.0 assegnava a ogni account OAuth un issuer nella forma
`local:oauth:<provider>`. È il valore che Better Auth costruisce per un provider
che non dichiara un issuer proprio. I provider OpenID Connect lo dichiarano,
quindi il valore giusto per un account Google è `https://accounts.google.com`.
GitHub non dichiara niente, quindi per lui `local:oauth:github` era corretto.

Better Auth cerca l'account per coppia `(issuer, accountId)` e non ripiega su
`providerId`, quindi una riga Google scritta dalla migration della 2.0 non viene
mai trovata all'accesso.

### Perché questo chiude fuori le persone

La conclusione naturale è che l'utente si ritrovi un secondo account. Per la
maggior parte non succede questo. Better Auth collegherebbe l'accesso non
riconosciuto all'utente esistente tramite l'email, ma quel percorso viene
rifiutato quando l'utente locale ha `emailVerified` falso, che è il valore
predefinito (`accountLinking.requireLocalEmailVerified`). La migration della 2.0
ricava `emailVerified` dal fatto che il timestamp di Auth.js fosse valorizzato,
e Auth.js lo lascia nullo per quasi tutti gli account creati via OAuth. Quegli
utenti ricevono `account not linked` e non entrano affatto.

### Cosa fare per l'issuer

Prendi la release ed esegui la migration. È un file nuovo e non una correzione
di quello della 2.0, perché una migration applicata non viene mai rieseguita:
modificare il file della 2.0 non riparerebbe nessuno di quelli che hanno già
migrato, cioè tutti quelli che il difetto colpisce.

```bash
git fetch upstream --tags
git merge v2.0.2
npm install
npx prisma migrate deploy
```

Poi verifica il risultato contro quello che la libreria cercherebbe davvero:

```bash
npm run check:deploy
```

Il controllo è di sola lettura. Nella 2.0.2 era uno script a sé, `scripts/verify-auth-migration.mjs`, che leggeva l'issuer che ogni provider configurato
dichiara, lo confrontava con quello memorizzato ed elencava ogni riga che non
sarebbe stata trovata, invece di confrontare il tuo database con un valore
scritto dentro lo script, ed è quella distinzione la ragione per cui l'errore
originale è sopravvissuto ai nostri controlli: una verifica che confronta i dati
con la propria assunzione non può che confermarla.

**Dalla 2.1.0 controlla altro**, perché Better Auth ha rimosso la colonna e con
lei i due helper che lo script leggeva. Se sei sulla 2.1.0 o successiva non puoi
più verificare con questo una riparazione della 2.0.2, e non ti serve: la
migrazione della 2.1.0 elimina la colonna in cui quei valori vivevano. Vai alla
[2.1.0](#210-la-tabella-account-torna-allineata-a-better-auth-173) e prendi
quella.

Il campo `emailVerified` dei tuoi utenti resta com'è, ed è corretto così. Con
l'issuer giusto la coppia `(issuer, accountId)` trova l'account direttamente e
il collegamento per email non viene mai raggiunto, quindi non c'è niente da
riparare a mano. Il primo accesso riuscito riporta `emailVerified` a true da
solo, con quello che dichiara il provider.

### Se la migration si ferma con un errore

Anche Cognito, Microsoft Entra ID e Paybin dichiarano un issuer, ma il loro è
costruito dalla tua configurazione o dal token: la region e lo user pool, il
claim `iss`, l'opzione `issuer`. Nessun file spedito col kit può sapere quale
valore sia giusto per la tua installazione, quindi la migration si ferma invece
di scriverne uno plausibile.

Ripara quelle righe a mano, dentro una transazione, poi riesegui la migration:

```sql
UPDATE "Account"
   SET "issuer" = 'https://l-issuer-che-usa-davvero-il-tuo-provider'
 WHERE "providerId" = 'id-del-tuo-provider'
   AND "issuer" = 'local:oauth:id-del-tuo-provider';
```

Il valore da scrivere è quello che il tuo provider mette nel claim `iss` del suo
ID token. Per Cognito è `https://cognito-idp.<region>.amazonaws.com/<userPoolId>`.

Se un utente ha già fatto un accesso riuscito dopo la 2.0, ha due righe: quella
migrata e quella creata da Better Auth. Cancella la migrata invece di
aggiornarla, altrimenti collide con l'indice unico su `(issuer, accountId)`. La
migration lo fa da sé per i provider che ripara.

### Provider aggiunti con generic-oauth

Un provider che hai aggiunto tu ha un id che la migration non sa classificare,
quindi resta intatto e viene nominato in un avviso. Quasi tutti questi provider
usano il ripiego e sono già corretti.

**Quell'avviso non lo vedrai.** L'abbiamo verificato: con un account GitHub nel
database la migration lo emette e la CLI di Prisma non stampa niente. Vale anche
per i provider OAuth semplici che la migration salta di proposito, quindi
un'esecuzione silenziosa è l'esito normale e non il segno che tutto è stato
classificato.

Esegui `npm run check:deploy` dopo la migration. Sulla 2.0.x lo script che ha sostituito leggeva
la tua configurazione e riportava quello che la migration non aveva potuto
decidere, ed era l'unica cosa che te lo diceva. Dalla 2.1.0 la colonna non c'è
più e il controllo risponde a una domanda diversa, quindi su quella versione qui non
resta niente da classificare.

### Vengono scollegati tutti

Leggi prima questo. I token di sessione appartengono alla libreria che li ha
emessi, quindi **ogni sessione attiva finisce nel momento in cui pubblichi**. I
tuoi utenti non restano chiusi fuori: fanno di nuovo l'accesso e ritrovano tutto
dov'era. Scegli il momento di conseguenza.

### La migrazione del database

La release porta una migration. Sposta dati, non è una rinomina, e uno degli
spostamenti fallisce in silenzio se non avviene: **le password escono da
`User.passwordHash` per finire in una riga di `Account`**. Se salta, il database
resta valido, non compare nessun errore, e ogni utente con una password
semplicemente non riesce più ad accedere.

Quindi conta, prima e dopo. Non come rito: è l'unico segnale che ricevi.

```sql
-- PRIMA della migration
SELECT count(*) FROM "User" WHERE "passwordHash" IS NOT NULL;

-- DOPO la migration
SELECT count(*) FROM "Account" WHERE "providerId" = 'credential';
```

**I due numeri devono coincidere.** Se non coincidono, fermati e ripristina: non
pubblicare l'applicazione sopra un database migrato a metà.

La migration gira dentro una transazione, quindi un errore lascia il database
esattamente com'era. È voluto: Prisma non avvolge i file di migration in una
transazione da sé, e una migrazione di questo tipo applicata a metà è peggio di
una fallita del tutto, perché nessuna versione dell'applicazione sa parlare al
risultato.

Provala prima su una copia che contenga dati veri. Una migration provata contro
un database appena seminato passa sempre, perché un seed pulito non produce mai
le righe che la rompono: l'utente senza nome, l'account la cui scadenza del token
è un intero, l'utente da magic link che non ha nessuna riga account.

### Cos'altro fa la migration

| Cambiamento | Cosa significa per i tuoi dati |
|-------------|--------------------------------|
| `emailVerified` diventa un booleano | Chi aveva una data di verifica ora è `true`. La data in sé è persa. |
| `name` diventa obbligatorio | Chi non ne aveva uno riceve la parte locale della sua email. Le stringhe vuote contano come mancanti, perché soddisfano il vincolo mostrando comunque un nome vuoto. |
| `Account` viene ricostruita | Colonne rinominate, più una chiave unica nuova su `issuer` e `accountId`. |
| `Session` viene ricostruita | Il kit usava sessioni JWT, quindi la tabella era vuota e non c'è niente da portare. Ora le sessioni sono righe. |
| `VerificationToken` diventa `Verification` | Chiave primaria singola, `token` rinominato in `value`. |
| `PasswordResetToken` sparisce | I token di reset stanno in `Verification`. Chi ha un link inutilizzato deve chiederne uno nuovo. |

**Se ti sei scritto la migration da solo**, due dettagli valgono la pena, perché
la guida di migrazione da Auth.js non documenta né l'uno né l'altro e tutti e due
falliscono in silenzio:

1. **L'`issuer` di un account OAuth non è il nome del provider, e non è lo stesso
   per tutti i provider.** La guida mostra `local:credential` per le password e
   si ferma lì. `local:oauth:<provider>` è quello che la libreria costruisce per
   un provider che non dichiara un issuer proprio, quindi è giusto per GitHub e
   sbagliato per Google, il cui issuer è `https://accounts.google.com`. Se lo
   sbagli, gli account esistenti non vengono riconosciuti al primo accesso.
   Leggi la [2.0.2](#202-riparare-lissuer-degli-account-oauth) qui sopra: il kit
   questo errore lo ha spedito nella 2.0 e lo ripara lì, e la stessa sezione
   spiega come controllare le tue righe invece di fidarti di un valore scritto
   a mano.
2. **`expires_at` è una conversione, non una rinomina.** Conteneva secondi unix
   come intero; `accessTokenExpiresAt` è un timestamp. Rinominala e ogni token
   OAuth nella tua tabella risulta scaduto nel 1970.

### Cose che non esistono più

Se usavi una di queste direttamente, ecco cosa la sostituisce:

| Rimosso | Sostituto |
|---------|-----------|
| `User.sessionVersion` | Le sessioni sono righe. Revocarne una è cancellarla. |
| `src/lib/session.ts` | Lo stesso, più `session.cookieCache` in `src/auth.ts`. |
| `PasswordResetToken` e i suoi aiutanti | `auth.api.requestPasswordReset` e `auth.api.resetPassword`. |
| `SessionProvider` nel layout radice | Non serve. Il client legge la sessione senza provider. |
| `next-auth`, `@auth/prisma-adapter` | `better-auth`, `@better-auth/prisma-adapter`. |

### Variabili d'ambiente: niente da rinominare

`AUTH_SECRET` mantiene il suo nome, e `NEXT_PUBLIC_APP_URL` viene riusata come
URL di base. Better Auth preferirebbe `BETTER_AUTH_SECRET` e `BETTER_AUTH_URL`,
ma l'aggiornamento scollega già tutti, e aggiungerci sopra una variabile da
rinominare non porta niente.

### Due cambi di comportamento da sapere

**La registrazione non manda più un magic link.** Crea l'account, collega la
persona, e manda l'email di verifica separatamente. Stessa destinazione, un
trucco in meno in mezzo.

**Il rate limiting è integrato.** `/sign-in/email` consente tre tentativi ogni
dieci secondi di suo, il che è più severo di quello che il kit faceva a mano.

### Se il build fallisce su una rotta che hai cancellato

Dopo l'aggiornamento, `next build` può fallire con un modulo mancante che punta a
`src/app/api/auth/[...nextauth]/route.js`, un file che non esiste più. È la cache
del build che ricorda il vecchio nome della rotta. Cancella `.next` e ricostruisci.

### Farsi avvisare quando esce una release

Ogni release è taggata e pubblicata, quindi non serve seguire i commit di questo
repository per sapere quando esce qualcosa. Su GitHub apri il repository, usa
**Watch**, scegli **Custom** e spunta solo **Releases**. Riceverai una notifica
quando viene pubblicata una versione e silenzio per tutto il resto.

## Prima di aggiornare qualsiasi cosa

Committa o metti da parte il tuo lavoro, così il diff che rivedi è la release e nient'altro. Poi, dopo il merge:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Quattro comandi, in quest'ordine, perché falliscono dal più economico al più costoso. Un errore di tipo trovato in due secondi è un errore di tipo per cui non hai aspettato quattro minuti di build.
