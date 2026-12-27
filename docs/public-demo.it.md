---
title: Una demo pubblica
description: Una seconda istanza che chiunque può provare senza un account.
group: In produzione
translated_from: public-demo.md
source_checksum: ae85c195b6fb
---

# Una demo pubblica

Per offrire una demo come [demo.openstarterkit.dev](https://demo.openstarterkit.dev) senza chiedere ai visitatori alcun dato personale, pubblica una **seconda istanza** del repository su un **database isolato** e lì imposta `DEMO_MODE="true"`, più le chiavi di test di Stripe. Sul deploy di marketing imposta `NEXT_PUBLIC_DEMO_URL` all'indirizzo della demo, così i link di accesso puntano lì. Riempi la demo con dati credibili:

```bash
npm run db:seed:demo   # cancella utenti e progetti su quel database e ricrea i dati di esempio
```

Cosa cambia esattamente la modalità demo è spiegato in [Autenticazione](./authentication.md). Le sessioni registrano comunque l'indirizzo IP da cui arrivano, come in ogni deploy, e il reset notturno le cancella; gli altri visitatori ne vedono solo una parte.
