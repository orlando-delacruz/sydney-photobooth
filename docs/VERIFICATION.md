# Verification and release

These checks are planned. Local results are recorded in
[VERIFICATION-RESULTS.md](VERIFICATION-RESULTS.md); the live delivery and domain checks were completed
on 1 December 2026. Record the environment, date, and actual result as each check is run.

| Check | Expected result | Requirement |
| --- | --- | --- |
| Public page and navigation | One indexable production page at `/`; the generated local preview is noindex. All section links, package actions, and assets resolve. | R1, R4 |
| Catalogue audit | Three matching services and nine priced packages. Every name, price, unit, duration, and inclusion matches the client catalogue; Backdrops starts at $450 as Backdrop Styling. | R2 |
| Branding and content audit | Sydney copy, approved photos, accurate captions, and verified claims. Search visible copy and metadata for leftover older-brand and Melbourne references. | R3 |
| Layout | At 320 px, a typical phone size, tablet size, and desktop size, text and controls fit without horizontal page scrolling. | R5 |
| Visual system and readability | Warm Frame tokens, type scale, CTA family, gallery and native mobile disclosure are applied; body copy is at least 16 px and functional labels at least 12 px. | R3, R5 |
| Keyboard and accessibility | Skip link, menu, disclosures, package actions, and form work with the keyboard. Focus and feedback are visible and accessible. Check contrast and zoom. | R5 |
| Simulated form validation | Blank name, invalid email, missing spam token, invalid option values, and timezone-sensitive event dates cause no false rejection. Optional fields can be omitted. | R4 |
| Public fail-closed state | A public host with incomplete EmailJS settings disables submission instead of simulating or clearing details. | R4, R5 |
| Preview isolation | A regenerated preview cannot use live EmailJS settings even when production config is populated, and the preview server binds to loopback. | R4, R5 |
| Configured live send | With fake live IDs, a mocked reCAPTCHA and a stubbed EmailJS response, a valid enquiry makes exactly one request and shows success only after acceptance. | R4 |
| Deployment gate | The workflow stops before upload unless `liveSending` is true and the service ID, template ID, public key and reCAPTCHA site key are present. | R4, R6 |
| Simulated send results | Success shows the correct status. Rejection, network failure, and timeout preserve entries. A double-click makes one in-flight request. | R4, R5 |
| Metadata and images | Page title, description, heading, and canonical URL identify Sydney. Images have usable dimensions and accurate alt text where needed. The generated preview is noindex with disallow-all robots. | R1, R3, R5 |
| Live delivery and domain | After approval, HTTPS loads the page and assets, JavaScript revalidates rather than serving a stale config, and a single labelled test enquiry arrives in the Sydney inbox with the expected details and reply address. | R6 |

## Release and recovery

1. Confirm the Namecheap hosting type, domain document root, current domain state, and HTTPS setup. Review the Sydney inbox, spam check, privacy notice, and applicable EmailJS origin settings.
2. Obtain the owner's production approval before uploading to the live domain or changing domain or email settings. Save a backup of existing files and capture any settings that will change.
3. Upload only the publishable files. Verify the intended HTTPS address, canonical metadata, and available redirects from alternate hosts. Preserve working email records when changing domain settings.
4. Send the approved test enquiry and verify receipt. If the live page or form prevents visitors from enquiring, correct it or restore the saved files and settings, then recheck the domain. Do not enable the local simulation on the public host; an unconfigured public form fails closed.

[Namecheap upload instructions](https://www.namecheap.com/support/knowledgebase/article/181/27/how-do-i-upload-my-site/)

