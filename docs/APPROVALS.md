# Owner approvals and launch inputs

**Recorded:** 29 November 2026  
**Source:** Written answers supplied by the owner in the project conversation.  
**Approver:** Business owner (name not recorded in this file).

## Answers received

| # | Item | Answer |
| --- | --- | --- |
| 1 | Production release and one labelled live test enquiry | **Approved** |
| 2 | All 43 gallery photos plus hero and service imagery, including required permissions | **Approved** |
| 3 | Privacy notice beside the enquiry form | **Approved** |
| 4 | Business claims listed in the approval request | **Approved**. This covers public liability, travel, 360 rate, setup/space/power, package badges and the Backdrops wording/inclusions/pricing as currently presented. |
| 5 | $130 roving photographer add-on | **Approved for the Roving Photobooth only.** The page uses the catalogue name **Roaming Photobooth** for this service. |
| 6 | Sydney enquiry inbox | **photoboothsydneyhire@gmail.com** — owner-designated destination. |
| 7 | Hosting | **Static hosting approved; WordPress explicitly rejected.** Owner wants GitHub-connected automatic deployment to Namecheap, similar to `vercel --prod`. |

## What this authorises

- Uploading the contents of `site/` to the approved Namecheap document root.
- Publishing the approved gallery, hero and service photography.
- Publishing the current privacy notice and the approved business claims.
- Advertising the $130 roving photographer add-on **only with the Roaming Photobooth**.
- Sending one labelled live test enquiry after the Sydney EmailJS and reCAPTCHA settings are in place.

## Still required before launch

These are setup inputs, not new approvals:

- Sydney EmailJS service ID, template ID and public key.
- reCAPTCHA v2 site key and secret key.
- EmailJS template configured with the approved inbox and `{{roving_photographer}}`.
- Namecheap hosting product, FTP/SFTP host, username, password and document-root path.
- HTTPS/canonical host and DNS/MX backup.
- GitHub repository and the deployment secrets described in [DEPLOYMENT.md](DEPLOYMENT.md).
- One live test enquiry delivered to the approved inbox.

## Boundaries

- Do not publish phone numbers, social links, reviews or travel areas that were not part of the approved copy.
- Do not rename the catalogue service from “Roaming Photobooth” to “Roving Photobooth” without a separate content approval.
- Do not put the inbox password, EmailJS private key or reCAPTCHA secret in the repository or website.
- The local preview remains loopback-only and noindex.
