# Cookie consent

**Out of the box there is nothing to ask consent for**: the only cookie is the session, which is strictly necessary, and Vercel Analytics is cookieless. So the banner ships off, and the sample `/cookies` page says no banner is required.

## Turning it on

**Turn it on the day you add something that sets cookies or tracks visitors**: Google Analytics, an ad pixel, a chat widget. Set `NEXT_PUBLIC_COOKIE_CONSENT="true"` and load those scripts through `<ConsentScript>` instead of `next/script`:

```tsx
import { ConsentScript } from "@/components/consent/consent-script"

<ConsentScript src="https://www.googletagmanager.com/gtag/js?id=G-XXXX" strategy="afterInteractive" />
```

A wrapped script loads only after the visitor chooses *Accept*. With the variable off, `<ConsentScript>` is plain `next/script`, so wrapping costs nothing until you need it.

![The cookie banner at the bottom left of a page, with the same Reject and Accept buttons and a link to the Cookie Policy](../public/media/cookie-consent.webp "With NEXT_PUBLIC_COOKIE_CONSENT=\"true\": the banner sits over the page without covering it.")

## What the banner does

It follows the Italian Garante's 2021 guidelines, among the strictest in Europe. *Accept* and *Reject* look the same, closing it counts as a rejection, scrolling is not consent, and it does not cover the page. The choice is stored for six months in a technical cookie, `cookie_consent`, and *Cookie settings* opens the banner again. When a visitor withdraws consent the page reloads, because a script that already ran cannot be unloaded; cookies it set are its own to clear. With the variable on, the `/cookies` page describes the optional cookies too: adapt it to what you actually load.

## No banner, or a banner with categories

**Prefer no banner at all?** Use analytics that set no cookies, such as Vercel Analytics (already in the kit) or Plausible, and leave the variable off. **Need categories** (analytics, marketing, separately)? The banner is a single yes or no, which fits one purpose. If you load scripts for different purposes or from several third parties, the Italian Garante also expects a way to choose them one by one, so add categories before you go live. The banner is one component in `src/components/consent/`, small enough to extend; for a full consent manager, [vanilla-cookieconsent](https://github.com/orestbida/cookieconsent) is a mature open source option.
