# Phase 3 · Enquiry and EmailJS

**Start after the page and form layout are available.**

1. Use the [enquiry spec](../ENQUIRY.md) to wire package prefill, input checks, and submission states. Clear the form only when a send is accepted.
2. Add one EmailJS send path with a form-level in-flight guard. Keep the send seam easy to simulate in preview and browser checks.
3. Document the public configuration settings. Define the Sydney template field mapping and its fixed recipient, subject, and reply address. Require the spam check in the EmailJS settings for public sends.
4. Confirm the dedicated Sydney inbox and authorised access for the live provider setup. If these are pending, use a simulated sender for local review and keep the production form unavailable.
5. Check package selection, invalid input, spam-check failure, a successful simulated send, and an error that keeps all entered details.

**Exit check:** Local form behaviour matches the spec. Live template settings and inbox ownership are confirmed or recorded as release blockers.

