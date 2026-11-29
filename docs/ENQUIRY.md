# Enquiry system specification

## Form interface

| Label | Email field | Behaviour |
| --- | --- | --- |
| Name | `name` | Required. Reject blank or whitespace-only input. |
| Email | `email` | Required. Check email format. |
| Event date | `event_date` | Optional date. Allow the visitor to enquire without a confirmed date. |
| Venue or suburb | `venue` | Optional short text. |
| Service | `service` | Optional choice from the public service catalogue. |
| Package | `package` | Optional choice from the published packages. |
| Roving photographer | `roving_photographer` | Optional Yes/No. Always-visible $130 add-on; controls are enabled only for the Roaming Photobooth, disabled and cleared otherwise, and validation rejects it elsewhere. Send `Not answered` when omitted. |
| Message | `message` | Optional text. Encourage event details and avoid requesting sensitive information. |

Use length limits in the form. Trim text, validate selected values against the displayed options, and send package names from the catalogue. Keep the form useful when the visitor has yet to choose a package. A package action sets the exact corresponding choice and takes the visitor to the form.

## Send flow

1. Validate entries and show clear messages next to invalid fields. Keep the visitor's inputs.
2. Obtain the reCAPTCHA v2 response. Submit only the expected enquiry fields and the verification token using EmailJS's public identifiers.
3. Use a fixed Sydney recipient, an authenticated sender configured in EmailJS, a fixed subject identifying Sydney, and the visitor's email as the reply address. Escape visitor inputs in the message template.
4. While waiting, disable repeat submission and show a sending status. After provider acceptance, show an accessible confirmation that the enquiry was sent.
5. If the request fails, preserve the details, make retry available, and reset the spam check when needed. For an uncertain result such as a timeout, say delivery could not be confirmed and avoid an automatic resend.

## Configuration and privacy

- Keep email credentials, private keys, and CAPTCHA secrets in the respective provider settings. Document the required public IDs and site key without using production values in examples.
- Use a separate Sydney template and restrict authorised origins where the EmailJS plan supports it. Confirm account capacity and domain settings before release. Never share the older sites' templates for Sydney submissions.
- Keep form details out of browser storage, URL parameters, and logs. Place a plain-language privacy notice beside the form and confirm it with the owner before public collection.
- Keep the send control disabled until the form script is ready. When scripts or live settings are unavailable, show a clear message and prevent the browser from putting form details into the URL. Local verification uses a simulated service response.
- The generated preview writes a blank EmailJS configuration and the controller treats `data-preview="true"` as preview mode, so copied production settings cannot enable live sending there. The preview server binds to `127.0.0.1`; a shared preview needs an approved, access-controlled host.

[EmailJS template setup](https://www.emailjs.com/docs/tutorial/creating-email-template/) · [CAPTCHA setup](https://www.emailjs.com/docs/user-guide/adding-captcha-verification/) · [Origin settings](https://www.emailjs.com/docs/faq/can-i-add-my-domain-to-allowlist/)

