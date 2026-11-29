# Sydney EmailJS template and public configuration

This is the release specification for the dedicated Sydney enquiry path. It is **not configured**
yet: `site/assets/js/emailjs-config.js` has blank values and `liveSending: false`.

Simulation is only available in the generated local preview on loopback. On a public host with
missing or disabled settings the form disables itself and shows an unavailable message; it never
simulates, sends, or clears visitor details. Do not reuse the Shot and Prints or Melbourne
Photobooth Hire service, template or inbox.

## What the browser sends

The form posts to `https://api.emailjs.com/api/v1.0/email/send` with the fields below. The
roving photographer answer is optional and arrives as `Yes`, `No` or `Not answered`.

```json
{
  "service_id": "<Sydney service ID>",
  "template_id": "<Sydney template ID>",
  "user_id": "<Sydney EmailJS public key>",
  "template_params": {
    "name": "Visitor name",
    "email": "visitor@example.com",
    "event_date": "2027-03-14",
    "venue": "Venue or suburb",
    "service": "Premium Photobooth",
    "package": "The Three-Hour Photo Booth",
    "roving_photographer": "Yes",
    "message": "Event details",
    "g-recaptcha-response": "<reCAPTCHA v2 token>"
  }
}
```

No other fields are sent. The form never logs the payload or stores it in browser storage.

## EmailJS service

- Use a dedicated Sydney service connected to the client-owned Sydney mailbox:
  `photoboothsydneyhire@gmail.com`.
- Keep any SMTP/API credentials in EmailJS, never in `site/`. The inbox address belongs in the
  EmailJS template settings, not in public page copy.
- Confirm the service can send to the Sydney inbox before going live.
- Restrict allowed origins to the production site if the EmailJS plan supports it:
  - `https://photoboothsydneyhire.com.au`
  - `https://www.photoboothsydneyhire.com.au` if that host also serves the page

## EmailJS template settings

| Setting | Value |
| --- | --- |
| Template name | `Sydney Photobooth Enquiry` |
| To Email | `photoboothsydneyhire@gmail.com` (fixed; not a visitor-controlled variable) |
| From Name | `Sydney Photobooth` or the authenticated sender name |
| From Email | Authenticated sender configured in EmailJS |
| Reply-To | `{{email}}` |
| Subject | `Sydney Photobooth enquiry — {{name}}` |
| reCAPTCHA | Enable reCAPTCHA v2 in the template settings |

`{{email}}` must be the visitor’s email. Do not put the visitor’s address in the To field.

## Template content

EmailJS escapes double-bracket variables by default. Use **double** braces for every visitor value
and never use triple braces for visitor input. The template can use a simple table for the fields
and a plain-text message block.

Suggested body:

```html
<h2 style="margin:0 0 16px;font-family:Arial,sans-serif;color:#172343">Sydney Photobooth enquiry</h2>
<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;color:#172343">
  <tr><td style="padding:4px 16px 4px 0"><strong>Name</strong></td><td>{{name}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Email</strong></td><td>{{email}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Event date</strong></td><td>{{event_date}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Venue or suburb</strong></td><td>{{venue}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Service</strong></td><td>{{service}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Package</strong></td><td>{{package}}</td></tr>
  <tr><td style="padding:4px 16px 4px 0"><strong>Roving photographer</strong></td><td>{{roving_photographer}}</td></tr>
</table>
<p style="font-family:Arial,sans-serif;font-size:14px;color:#172343;margin:20px 0 6px"><strong>Message</strong></p>
<p style="font-family:Arial,sans-serif;font-size:14px;color:#172343;white-space:pre-wrap;margin:0">{{message}}</p>
```

Use `{{message}}`, not `{{{message}}}`. The same escaping rule applies to names, venues, services
and packages. There is no need to HTML-encode values in the browser before sending.

## reCAPTCHA v2

1. Create a v2 “I’m not a robot” site in the Google reCAPTCHA admin console.
2. Add the production domain(s), and any temporary test domain used during approved verification.
3. Put the **site key** in `site/assets/js/emailjs-config.js`.
4. Keep the **secret key** in Google/EmailJS only. Never put it in the website or repository.
5. Enable reCAPTCHA for this template in EmailJS. The browser sends the token as
   `g-recaptcha-response`; EmailJS validates it server-side.

The browser renders the v2 checkbox in `compact` size at 420 px and below, and `normal` above that.
The widget container has internal overflow so a provider-size change cannot widen the page.

If the widget fails to load, the site keeps the submit button disabled and shows a message. There is
no fallback to an older template or inbox.

## Public configuration

After the Sydney service, template, inbox and keys are confirmed, and production is approved, fill
these browser-safe values in `site/assets/js/emailjs-config.js`:

```js
export const EMAILJS = {
  serviceId: '<Sydney service ID>',
  templateId: '<Sydney template ID>',
  publicKey: '<Sydney EmailJS public key>',
  recaptchaSiteKey: '<reCAPTCHA v2 site key>',
  liveSending: true,
}
```

These are public identifiers, like a Formspree form ID. They are not sufficient to read the inbox
or send with a private key. `liveSending: true` is an explicit switch so a local preview cannot
accidentally send before the owner approves. If it is false on a public host, the form fails closed;
setting it false is not a way to re-enable simulation.

The hosting configuration must let browsers revalidate `emailjs-config.js` and `enquiry.js` after a
settings change or rollback. The supplied Apache/LiteSpeed example does this; verify the live
`Cache-Control` response before relying on it.

## Approved production test

After upload and written approval, send one enquiry labelled in the message field:

> TEST — Sydney Photobooth website verification

Confirm in `photoboothsydneyhire@gmail.com`:

- Subject shows the Sydney label and visitor name.
- Name, email, event date, venue, service, package, roving photographer answer and message are intact.
- The roving photographer answer shows `Yes`, `No` or `Not answered`.
- Reply-To is the test visitor address.
- The EmailJS log shows one accepted send and a successful reCAPTCHA check.
- The browser shows the live success message only after the provider accepts.

Record the result in `docs/VERIFICATION-RESULTS.md`.
