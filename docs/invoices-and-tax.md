# Invoices and tax

Invoices come from Stripe as they are. Tax is off until you turn it on.

## Invoices

The billing page lists the last ten invoices from Stripe, each with its total in the invoice's own currency, its status, a link to the hosted invoice page and a link to the PDF.

## Stripe Tax

Set `STRIPE_AUTOMATIC_TAX="true"` and Checkout turns on automatic tax, requires a billing address and collects tax IDs (VAT numbers). The address and business name typed in Checkout are saved back onto the Stripe customer, which Stripe requires for both.

**Set up Stripe Tax before you turn it on**: in the Stripe dashboard, activate Tax with your head office address and add a registration for every place you collect tax in. This is the part worth reading twice, because of how it fails: **with Stripe Tax not active, Stripe does not refuse the checkout.** It creates the session, collects the address and charges no tax, and the invoice records the reason as `not_collecting`. So at checkout the kit asks Stripe for the Tax settings and, while they are not active, logs a warning naming what is missing. It never blocks a payment.

What it does not do:

- It is **not free**: Stripe charges for Tax per transaction, on top of its usual fees. Their pricing page has the current rate, and it is worth reading before you turn this on
- It **registers you nowhere**. Whether you have to register, and where, is a question for your accountant
- It collects **only where you have added a registration**; elsewhere the tax is zero
- Whether a price includes tax or adds it on top is set on the Stripe price. **A price with no tax behaviour set is treated as tax exclusive**
