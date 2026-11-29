# Architecture and technologies

## System design

```mermaid
flowchart LR
    V[Visitor browser]
    H[Namecheap hosting]
    C[reCAPTCHA v2]
    E[EmailJS Sydney template]
    I[Sydney inbox]
    V -->|Loads page and assets over HTTPS| H
    V -->|Completes spam check| C
    V -->|Sends enquiry and spam check token| E
    E -->|Sends templated email| I
```

The host serves the page and images. The browser handles section navigation, package selection, and form feedback. EmailJS checks the spam token and sends the enquiry using a preset template. The site has no application server or database in the planned static deployment.

## Technology and ownership

| Choice | Role |
| --- | --- |
| Semantic HTML | Public content, anchor links, package details, form, and FAQ controls |
| CSS | Responsive layout, design values, and visible keyboard focus |
| Browser JavaScript | Package prefill, form state, and EmailJS submission |
| EmailJS REST send endpoint | Delivers enquiries with a dedicated Sydney template |
| reCAPTCHA v2 | Verifies a human before the template sends |
| Namecheap | Existing hosting and domain. Confirm the product and publishing method before release. |

### Planned project layout

Put publishable files in `site/`. The entry point is `site/index.html`. Keep styles, scripts, and licensed assets under `site/assets/`. Serve `site/` as the web root, with docs and repository files outside the upload. The public configuration may contain only EmailJS public IDs and the reCAPTCHA site key.

Keep public content in HTML so it is present when the page loads. Put form handling in one JavaScript module with a small email-send seam that tests can intercept. The form contract is defined in the [enquiry system spec](ENQUIRY.md). Use local preview with a simulated send during development.

## Decision record

| Decision | Reason |
| --- | --- |
| One static page | The owner wants one page. HTML, CSS, and browser JavaScript cover its publishing and interaction needs. |
| Shot and Prints as the content baseline | It already organises the shared offers, while Sydney has its own branding and layout. |
| Dedicated EmailJS template | Sydney enquiries go to the designated inbox and are easy to distinguish from the older sites. |
| Existing Namecheap account | The owner already has hosting and the domain. If the plan requires WordPress, resolve that publishing decision before changing the architecture. |

[EmailJS send reference](https://www.emailjs.com/docs/rest-api/send/) · [Namecheap hosting options](https://www.namecheap.com/support/knowledgebase/article.aspx/10065/2279/whats-the-difference-between-managed-wordpress-hosting-and-shared-hosting/)

